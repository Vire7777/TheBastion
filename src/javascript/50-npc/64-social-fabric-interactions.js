"use strict";

/* One mediation and intervention pipeline for every resident. Adult and
 * youth policies may have different consequences, but they cannot maintain
 * parallel discovery, event-selection, commitment or persistent case stores.
 * Only existing participants may ask. Never invent witnesses or NPCs.
 */
(() => {
    const S = setup.SocialFabric;
    S.interventions = function() {
        const root=S.ensure();
        const state=root.interventions;
        if (!state.cases || Array.isArray(state.cases) || typeof state.cases!=="object") state.cases={};
        state.version=1;
        return state;
    };
    S.socialRecords = function() {
        const ledger=setup.EventLedger.ensure();
        return [...ledger.records,...Object.values(ledger.archive||{})];
    };
    S.story = function(recordId) {
        const record=setup.EventLedger.findRecord(String(recordId||""));
        if (!record?.truth) return null;
        const policy=S.policyForSource(record.source);
        if (!policy?.mediationStory) return null;
        const story=policy.mediationStory(record);
        // A policy can restrict its own kinds of story, never invent actors or
        // redirect a genuine event to unrelated subjects.
        if (!story || story.record!==record || story.id!==record.id
            || !story.actor || !story.target || story.actor.id===story.target.id
            || record.truth.actorId!==story.actor.id || record.truth.targetId!==story.target.id
            || !Array.isArray(record.actorIds) || !record.actorIds.includes(story.actor.id)
            || !record.actorIds.includes(story.target.id)
            || !policy.acceptParticipants(story.actor,story.target)) return null;
        return story;
    };
    S.firsthand = function(record,personId) {
        const p=record?.perceptions?.player||{};
        return setup.EventLedger.knows(record.id,"player") && p.firsthand===true
            && String(p.sourceId)===String(personId);
    };
    S.possible = function(person) {
        if (!S.present(person) || !setup.WorldState.hasSeenMap()) return null;
        const candidates=[];
        // One discovery pass for all ages: only *spoken firsthand* incidents
        // qualify. Each registered policy decides whether it permits mediation.
        for (const record of S.socialRecords()) {
            if (!record?.id || record.truth?.actorId!==person.id || !S.firsthand(record,person.id)) continue;
            const story=S.story(record.id);
            if (story && S.present(story.actor) && S.present(story.target)
                && !S.interventions().cases[story.id]) candidates.push(story);
        }
        return candidates.sort((a,b)=>b.record.day-a.record.day)[0]||null;
    };
    S.pendingFor = function(person) {
        if (!S.present(person)) return null;
        for (const [id,item] of Object.entries(S.interventions().cases)) {
            if (item.status!=="pending" || item.targetId!==person.id
                || S.day()-item.day>12) continue;
            const story=S.story(id);
            if (!story || !S.present(story.actor)) continue;
            return {story,item};
        }
        return null;
    };
    S.foodCase = function(person) {
        if (!S.present(person)||S.ageGroup(person)!=="adult") return null;
        const records=S.socialRecords();
        for (const rec of records.slice().reverse()) {
            if(rec?.source!=="npcAutonomy" || rec.type!=="suspectedFood" || rec.truth?.actorId!==person.id
                || S.day()-Number(rec.day)>10 || !S.firsthand(rec,person.id)
                || S.interventions().cases[rec.id]) continue;
            return rec;
        }
        return null;
    };
    S.misplacedCase = function(person) {
        if(!S.present(person))return null;
        for(const rec of S.socialRecords().slice().reverse()) {
            if(!rec || rec.type!=="misplacedObject"
                || !["npcAutonomy","youth209"].includes(rec.source)
                || rec.truth?.actorId!==person.id
                || rec.truth?.objectCause!=="misplaced"
                || S.day()-Number(rec.day)>12 || !S.firsthand(rec,person.id)
                || Number(setup.WorldState.locationId())!==Number(rec.locationId)
                || S.interventions().cases[rec.id]
                || setup.EventLedger.has(`${rec.id}:resolved`)
                || setup.EventLedger.has(`${rec.threadId}:outcome`))continue;
            if(rec.source==="youth209") {
                const ep=setup.YouthLives.state().episodes.find(e=>e.id===rec.threadId);
                if(!ep || ep.status!=="open" || ep.lastEventId!==rec.id)continue;
            }
            return rec;
        }
        return null;
    };
    S.actionGroups = function(person) {
        const actions=[];
        const pending=S.pendingFor(person);
        if(pending)actions.push({id:`social021:mediate:${pending.story.id}`,
            labelKey:"social021.mediate",cssClass:"is-discussion"});
        const offer=S.possible(person);
        if(offer)actions.push({id:`social021:offer:${offer.id}`,
            label:setup.t("social021.offer",{other:`${offer.target.firstName} ${offer.target.lastName}`}),cssClass:"is-discussion"});
        const missing=S.misplacedCase(person);
        if(missing)actions.push({id:`social021:search:${missing.id}`,
            labelKey:"social021.search",cssClass:"is-discussion"});
        const illness=S.waterAccountFor(person);
        if(illness)actions.push({id:`social021:waterAsk:${illness.id}`,
            labelKey:"social021.waterAsk",cssClass:"is-discussion"});
        const inspectWater=S.waterInvestigationFor(person,"inspect");
        if(inspectWater)actions.push({id:`social021:waterInspect:${inspectWater.id}`,
            labelKey:"social021.waterInspect",cssClass:"is-discussion"});
        const inspectTank=S.waterInvestigationFor(person,"inspectTank");
        if(inspectTank)actions.push({id:`social021:waterInspectTank:${inspectTank.id}`,
            labelKey:"social021.waterInspectTank",cssClass:"is-discussion"});
        const repairWater=S.waterInvestigationFor(person,"repair");
        if(repairWater)actions.push({id:`social021:waterRepair:${repairWater.id}`,
            labelKey:"social021.waterRepair",cssClass:"is-discussion"});
        const cleanTank=S.waterInvestigationFor(person,"cleanTank");
        if(cleanTank)actions.push({id:`social021:waterCleanTank:${cleanTank.id}`,
            labelKey:"social021.waterCleanTank",cssClass:"is-discussion"});
        const isolateWater=S.waterInvestigationFor(person,"isolate");
        if(isolateWater)actions.push({id:`social021:waterIsolate:${isolateWater.id}`,
            labelKey:"social021.waterIsolate",cssClass:"is-discussion"});
        const recovery=S.waterRecoveryFor(person);
        if(recovery)actions.push({id:`social021:waterRecovery:${recovery.id}`,
            labelKey:"social021.waterRecovery",cssClass:"is-discussion"});
        const food=S.foodCase(person);
        if(food)actions.push({id:`social021:inspect:${food.id}`,
            labelKey:"social021.inspect",cssClass:"is-discussion"});
        return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
    };
    S.act = function(person,actionId) {
        const match=/^social021:(offer|mediate|inspect|search|waterAsk|waterInspect|waterInspectTank|waterRepair|waterCleanTank|waterIsolate|waterRecovery):(.+)$/.exec(String(actionId));
        if(!match)return undefined;
        const [,action,id]=match;
        if(!S.present(person))return {text:setup.t("social021.unavailable"),chronicle:false};
        if(action==="waterAsk") {
            const incident=S.waterAccountFor(person);
            if(!incident||incident.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            return {text:setup.t("social021.waterSymptoms"),chronicle:false,
                _social021:{phase:"waterAsk",id,speaker:person.id,observed:false}};
        }
        if(action==="waterRecovery") {
            const incident=S.waterRecoveryFor(person);
            if(!incident || incident.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const repair=setup.EventLedger.findRecord(`${id}:repaired`);
            const thanked=Boolean(repair?.truth?.byPlayer && repair.actorIds?.includes(person.id));
            return {text:setup.t(thanked?"social021.waterRecoveryThanks":"social021.waterRecoveryNeutral"),
                chronicle:false,_social021:{phase:"waterRecovery",id,speaker:person.id,
                    day:S.day(),thanked,observed:false}};
        }
        if(["waterInspect","waterInspectTank","waterRepair","waterCleanTank","waterIsolate"].includes(action)) {
            const phase={waterInspect:"inspect",waterInspectTank:"inspectTank",waterRepair:"repair",
                waterCleanTank:"cleanTank",waterIsolate:"isolate"}[action];
            const incident=S.waterInvestigationFor(person,phase);
            if(!incident||incident.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const skill=key=>Number(setup.CharacterCreation?.effectiveSkillValue?.(key)||0);
            if(phase==="inspect" || phase==="inspectTank") {
                const trueSite=S.waterCause(incident)==="filterMeshBlocked"?"inspect":"inspectTank";
                const chance=setup.Utils.clamp(.13+skill("observation")*.09
                    +skill("medicine")*.12+skill("reasoning")*.075,.08,.91);
                const identified=phase===trueSite && S.waterRoll(`${id}:diagnosis:${S.day()}:${phase}`)<chance;
                const textKey=identified?(phase==="inspect"?"social021.waterIdentified":"social021.waterTankIdentified")
                    :(phase===trueSite?"social021.waterUnknown":"social021.waterWrongSite");
                return {text:setup.t(textKey),chronicle:false,
                    _social021:{phase:phase==="inspect"?"waterInspect":"waterInspectTank",id,
                        speaker:person.id,day:S.day(),locationId:incident.locationId,
                        identified,observed:false}};
            }
            const chance=phase==="isolate"
                ?setup.Utils.clamp(.18+skill("mechanics")*.09+skill("persuasion")*.12+skill("crafting")*.06,.08,.9)
                :setup.Utils.clamp(.10+skill("mechanics")*.16+skill("crafting")*.05
                    +skill("observation")*.05,.06,.92);
            const rollKey=phase==="isolate"?"isolatePlayer":phase==="cleanTank"?"cleanPlayer":"repairPlayer";
            const success=S.waterRoll(`${id}:${rollKey}:${S.day()}`)<chance;
            const key=phase==="isolate"?(success?"waterIsolated":"waterIsolationFailed")
                :phase==="cleanTank"?(success?"waterTankCleaned":"waterTankCleanFailed")
                    :(success?"waterFixed":"waterFailed");
            return {text:setup.t(`social021.${key}`),chronicle:false,
                _social021:{phase:{isolate:"waterIsolate",cleanTank:"waterCleanTank",repair:"waterRepair"}[phase],
                    id,speaker:person.id,day:S.day(),locationId:incident.locationId,
                    success,observed:false}};
        }
        if(action==="offer") {
            const story=S.possible(person);
            if(!story || story.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const trust=Number(person.playerRelation?.trust||0),aggression=Number(person.personality?.aggression??50);
            const chance=setup.Utils.clamp(0.63+trust/250-aggression/500,0.15,0.9);
            const accepted=setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:social021:offer:${id}`)<chance;
            return {text:setup.t(accepted?"social021.offerAccepted":"social021.offerRefused"),chronicle:false,
                _social021:{phase:"offer",id,speaker:person.id,accepted,observed:false}};
        }
        if(action==="mediate") {
            const pending=S.pendingFor(person);
            if(!pending||pending.story.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const decision=S.resolveMediation({eventId:id,target:person,actor:pending.story.actor});
            return {text:setup.t(decision.success?"social021.success":"social021.failure"),chronicle:false,
                _social021:{phase:"mediate",id,speaker:person.id,success:decision.success,
                    skill:decision.skill,observed:false}};
        }
        if(action==="search") {
            const rec=S.misplacedCase(person);
            if(!rec || rec.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const observation=Number(setup.CharacterCreation?.effectiveSkillValue?.("observation")||0);
            const reasoning=Number(setup.CharacterCreation?.effectiveSkillValue?.("reasoning")||0);
            const chance=setup.Utils.clamp(0.15+observation*0.12+reasoning*0.09,0.08,0.88);
            const found=setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:social021:missing:${id}`)<chance;
            return {text:setup.t(found?"social021.objectFound":"social021.objectUncertain"),
                chronicle:false,_social021:{phase:"search",id,speaker:person.id,
                    found,observation,reasoning,observed:false}};
        }
        if(action==="inspect") {
            const rec=S.foodCase(person);
            if(!rec||rec.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const skills=["medicine","preservation","observation","reasoning"].map(key=>Number(
                setup.CharacterCreation?.effectiveSkillValue?.(key)||0));
            const chance=setup.Utils.clamp(0.19+skills[0]*.11+skills[1]*.085
                +skills[2]*.045+skills[3]*.04,.1,.93);
            const roll=setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:social021:food:${rec.id}`);
            const proved=roll<chance && rec.truth.foodCause==="spoiled";
            // The cause was recorded BEFORE the player inspected; in an
            // unresolved case, even a trained observer cannot invent proof.
            return {text:setup.t(proved?"social021.foodSpoiled":"social021.foodInconclusive"),chronicle:false,
                _social021:{phase:"inspect",id,speaker:person.id,proved,observed:false}};
        }
        return undefined;
    };
    S.observeDisplayed = function(result,visibleText,renderedPerson) {
        const meta=result?._social021;
        if (!S.wasRenderedTo({result,visibleText,renderedPerson,meta,speakerId:meta?.speaker})) return false;
        if(meta.phase.startsWith("water"))return S.observeWaterRendered(result,visibleText,renderedPerson,meta);
        const person=S.person(meta.speaker);
        if(!S.present(person))return false;
        const cases=S.interventions().cases;
        if(meta.phase==="offer") {
            const story=S.possible(person);
            if(!story||story.id!==meta.id)return false;
            meta.observed=true;
            cases[story.id]={sourceId:person.id,targetId:story.target.id,
                day:S.day(),status:meta.accepted?"pending":"refused"};
            S.record({id:`social021:${story.id}:offer`,source:"socialFabric021",family:"residentRelations",
                type:"mediationOffered",threadId:story.record.threadId,
                actorIds:[person.id,story.target.id],knownTo:["player"],
                truth:{accepted:meta.accepted,originId:story.id}});
        } else if(meta.phase==="mediate") {
            const pending=S.pendingFor(person);
            if(!pending || pending.story.id!==meta.id || cases[meta.id].status!=="pending")return false;
            const {story}=pending;
            if (setup.EventLedger.has(`social021:${story.id}:mediation`)) return false;
            const policy=S.policyForSource(story.record.source);
            if (!policy?.applyMediation || !policy.applyMediation(story,meta.success)) return false;
            meta.observed=true;
            cases[meta.id].status=meta.success?"reconciled":"worsened";
            cases[meta.id].resolvedDay=S.day();
            // Both adults and children have ordinary nonsexual favor links.
            for(const p of [story.actor,story.target])setup.SocialActions.changeRelation(p,
                meta.success?{trust:5,affinity:3,familiarity:2}:{trust:-5,resentment:6},
                {ignoreSocialCaps:true});
            S.record({id:`social021:${story.id}:mediation`,source:"socialFabric021",
                family:"residentRelations",type:"playerMediation",threadId:story.record.threadId,
                actorIds:[story.actor.id,story.target.id],knownTo:["player"],
                truth:{originId:story.id,outcome:cases[meta.id].status,skill:"persuasion",level:meta.skill}});
        } else if(meta.phase==="search") {
            const rec=S.misplacedCase(person);
            if(!rec || rec.id!==meta.id || rec.truth?.objectCause!=="misplaced")return false;
            const other=S.person(rec.truth.targetId);
            if(!S.present(other))return false;
            // The owner finds the mislaid item in the same real location.
            // The accused has not heard the outcome yet: only the owner sees
            // the relief. Both-sided repair requires a later conversation.
            meta.observed=true;
            cases[rec.id]={day:S.day(),status:meta.found?"found":"unconfirmed",
                sourceId:person.id,targetId:other.id};
            if(meta.found) {
                // Only the owner's opinion changes. The accused has not
                // heard the news; reuse the common directed-link writer.
                S.link(person,other,{trust:5,resentment:-7},{});
                if(rec.source==="youth209") {
                    const ep=setup.YouthLives.state().episodes.find(e=>e.id===rec.threadId);
                    if(ep&&ep.status==="open"){
                        ep.status="resolved";ep.outcome="foundObject";
                        ep.endDay=S.day();ep.lastEventId=`${ep.id}:outcome`;
                        ep.foundByPlayer=true;
                        // Only the owner saw the recovered item. The accused
                        // remains unaware until the news is actually shared.
                        S.record({id:ep.lastEventId,source:"youth209",family:"youthSocial",
                            type:"foundObject",threadId:ep.id,actorIds:[ep.actorId,ep.targetId],
                            witnessIds:[person.id],knownTo:[],locationId:ep.locationId,
                            truth:{actorId:ep.actorId,targetId:ep.targetId,
                                originDay:ep.day,kind:ep.kind,objectCause:"misplaced",playerSearch:true},
                            npcFacts:[{personId:person.id,tag:"foundMissingItem",targetId:other.id}]});
                    }
                }
            }
            S.record({id:`social021:${rec.id}:search`,source:"socialFabric021",
                family:"residentRelations",type:"objectSearch",threadId:rec.threadId,
                actorIds:[person.id,other.id],witnessIds:[person.id],
                knownTo:["player",`npc:${person.id}`],locationId:rec.locationId,
                truth:{originId:rec.id,found:meta.found,objectCause:meta.found?"misplaced":"unconfirmed",
                    observation:meta.observation,reasoning:meta.reasoning}});
        } else if(meta.phase==="inspect") {
            const rec=S.foodCase(person);
            if(!rec||rec.id!==meta.id)return false;
            meta.observed=true;
            cases[rec.id]={day:S.day(),status:meta.proved?"spoiledProven":"inconclusive",
                sourceId:person.id,targetId:String(rec.truth.targetId||"")};
            const suspect=S.person(rec.truth.targetId);
            if(meta.proved && S.present(suspect) && S.settlePair(person,suspect,
                {trust:3,resentment:-8},{trust:3,resentment:-7})) {
                setup.SocialActions.changeRelation(person,{trust:5,familiarity:2},{ignoreSocialCaps:true});
                setup.SocialActions.changeRelation(suspect,{trust:4,familiarity:2},{ignoreSocialCaps:true});
            }
            S.record({id:`social021:${rec.id}:inspection`,source:"socialFabric021",
                family:"residentRelations",type:"foodInspection",threadId:rec.threadId,
                actorIds:[person.id,...(suspect?[suspect.id]:[])],knownTo:["player"],
                truth:{originId:rec.id,outcome:cases[rec.id].status,
                    foodCause:meta.proved?"spoiled":"unconfirmed"}});
        }else return false;
        const keys=Object.keys(cases);
        if(keys.length>60)for(const key of keys.slice(0,keys.length-60))delete cases[key];
        return true;
    };
    // Material incidents remain in the existing SocialFabric stream, not a quest
    // engine. Only actual residents can experience symptoms, recover or intervene.
    // Hidden physical truth belongs to EventLedger; conversational knowledge
    // is recorded solely after the exact sentence is displayed.
    S.waterState = function() {
        const state=S.stream("neighborhoodWater034",{version:1,nextFaultDay:0,lastDay:0,incidents:[]});
        if(!Array.isArray(state.incidents))state.incidents=[];
        if(!Number.isFinite(Number(state.nextFaultDay)))state.nextFaultDay=0;
        return state;
    };
    S.waterRoll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:water034:${key}`);
    S.waterIncident = id => S.waterState().incidents.find(item=>item.id===id) || null;
    // Physical cause is stored only in EventLedger; incident runtime state is
    // for scheduling/exposure, not an independent competing truth database.
    S.waterCause = item => setup.EventLedger.findRecord(item?.id)?.truth?.cause || null;
    S.waterResidents = locationId => setup.NPCState.population().filter(p=>S.present(p)
        && Number(p.homeLocation)===Number(locationId) && Number.isFinite(Number(p.age))
        && Number(p.age)>=0);
    S.waterSymptomRecord = (incident,id) => setup.EventLedger.findRecord(`${incident.id}:symptom:${id}`);
    S.waterExpose = function(incident,person,day) {
        if(!S.present(person) || person.state?.illness || person.state?.injury
            || Number(person.homeLocation)!==incident.locationId
            || incident.affectedIds.includes(person.id))return false;
        const evidence=S.record({id:`${incident.id}:symptom:${person.id}`,
            source:"socialFabric021",family:"residentHealth",type:"waterSymptoms",
            threadId:incident.id,actorIds:[person.id],witnessIds:[person.id],
            knownTo:[],locationId:incident.locationId,
            truth:{originId:incident.id,symptom:"stomach",day}});
        if(!evidence)return false;
        // These are REAL NPC health conditions, healed by the existing NPC
        // illness clock. Fixing the filter stops exposure, not illness instantly.
        person.state.illness={type:"stomach",severity:29+Math.floor(S.waterRoll(`${incident.id}:${person.id}:severity`)*12),
            remainingMinutes:2880+Math.floor(S.waterRoll(`${incident.id}:${person.id}:duration`)*2880)};
        incident.affectedIds.push(person.id);
        return true;
    };
    S.startWaterIncident = function(day,locationId=null,cause="filterMeshBlocked") {
        const state=S.waterState();
        if(state.incidents.some(c=>c.status==="faulty"))return null;
        const groups=[...new Set(setup.NPCState.population().map(p=>Number(p.homeLocation)))]
            .filter(id=>id>0 && (locationId==null || id===Number(locationId)))
            .map(id=>({id,people:S.waterResidents(id).filter(p=>!p.state?.illness && !p.state?.injury)}))
            .filter(g=>g.people.length>=2);
        const mixed=groups.filter(g=>g.people.some(p=>Number(p.age)<18)
            && g.people.some(p=>Number(p.age)>=18));
        const options=mixed.length?mixed:groups;
        if(!options.length)return null;
        const site=options[Math.floor(S.waterRoll(`site:${day}`)*options.length)];
        const people=site.people.slice().sort((a,b)=>a.id.localeCompare(b.id));
        // Actual affected residents are selected without always targeting a child.
        const ranked=people.map(person=>({person,
            roll:S.waterRoll(`victim:${day}:${site.id}:${person.id}`)}))
            .sort((a,b)=>a.roll-b.roll||a.person.id.localeCompare(b.person.id));
        const victims=ranked.slice(0,2).map(x=>x.person);
        if(!["filterMeshBlocked","cisternSediment"].includes(cause))return null;
        const id=`social021:${cause==="filterMeshBlocked"?"filter":"cistern"}:${day}:${site.id}`;
        const rec=S.record({id,source:"socialFabric021",family:"residentHealth",
            type:cause==="filterMeshBlocked"?"waterFilterFault":"waterCisternContamination",
            threadId:id,actorIds:victims.map(p=>p.id),witnessIds:[],knownTo:[],locationId:site.id,
            truth:{filterState:cause==="filterMeshBlocked"?"broken":"intact",cause,
                locationId:site.id}});
        if(!rec)return null;
        const incident={id,locationId:site.id,day,status:"faulty",affectedIds:[],
            repairedDay:0,repairedById:null,isolatedDay:0};
        state.incidents.push(incident);
        for(const person of victims)S.waterExpose(incident,person,day);
        state.incidents=state.incidents.slice(-8);
        return incident;
    };
    S.repairWaterIncident = function(incident,repairer,day,byPlayer=false) {
        if(!incident || incident.status!=="faulty" || !S.present(repairer)
            || setup.EventLedger.has(`${incident.id}:repaired`))return false;
        const cause=S.waterCause(incident);
        if(!["filterMeshBlocked","cisternSediment"].includes(cause))return false;
        const rec=S.record({id:`${incident.id}:repaired`,source:"socialFabric021",
            family:"residentHealth",type:cause==="cisternSediment"?"waterCisternCleaned":"waterFilterRepaired",
            threadId:incident.id,actorIds:[repairer.id],witnessIds:[repairer.id],
            knownTo:byPlayer?["player"]:[],locationId:incident.locationId,
            truth:{originId:incident.id,cause,repairerId:byPlayer?"player":repairer.id,byPlayer}});
        if(!rec)return false;
        incident.status="repaired";incident.repairedDay=day;
        incident.repairedById=byPlayer?"player":repairer.id;
        return true;
    };
    S.advanceWaterIncidents = function(day) {
        const state=S.waterState();
        if(Number(day)<=Number(state.lastDay||0))return 0;
        state.lastDay=day;
        if(!state.nextFaultDay)state.nextFaultDay=14+Math.floor(S.waterRoll("opening")*12);
        let count=0;
        const active=state.incidents.find(i=>i.status==="faulty");
        if(!active && day>=state.nextFaultDay) {
            const cause=S.waterRoll(`cause:${day}`)<0.55?"filterMeshBlocked":"cisternSediment";
            if(S.startWaterIncident(day,null,cause))count++;
            state.nextFaultDay=day+32+Math.floor(S.waterRoll(`next:${day}`)*20);
        }
        // Illness takes several days to emerge in a few residents; not all
        // children and adults are affected equally, and there is no epidemic
        // invented if the filter has already been repaired.
        for(const item of state.incidents.filter(i=>i.status==="faulty" && day>i.day)) {
            if(!item.isolatedDay && day-item.day<=11 && S.waterRoll(`${item.id}:exposure:${day}`)<0.44) {
                const eligible=S.waterResidents(item.locationId).filter(p=>!p.state?.illness
                    && !p.state?.injury && !item.affectedIds.includes(p.id))
                    .sort((a,b)=>a.id.localeCompare(b.id));
                if(eligible.length) {
                    const person=eligible[Math.floor(S.waterRoll(`${item.id}:patient:${day}`)*eligible.length)];
                    if(S.waterExpose(item,person,day))count++;
                }
            }
            // A competent resident can repair it without the player. A real
            // mechanic or repairer must exist; no invisible deus ex machina.
            if(day-item.day>=5 && S.waterRoll(`${item.id}:repair:${day}`)<0.21) {
                const skilled=setup.NPCState.population().filter(p=>S.present(p)
                    && ["mechanic","repairer"].includes(p.occupation) && Number(p.age)>=18)
                    .sort((a,b)=>a.id.localeCompare(b.id));
                const local=skilled.filter(p=>Number(p.homeLocation)===item.locationId
                    || Number(p.workLocation)===item.locationId);
                const candidates=local.length?local:skilled;
                const repairer=candidates.length?candidates[Math.floor(
                    S.waterRoll(`${item.id}:repairer:${day}`)*candidates.length)]:null;
                if(repairer && S.repairWaterIncident(item,repairer,day))count++;
            }
        }
        // Recovery is an actual change in the resident's existing health state.
        // The player only learns it if the recovering resident later speaks.
        for(const item of state.incidents)for(const residentId of item.affectedIds) {
            const resident=S.person(residentId);
            if(!S.present(resident) || resident.state?.illness?.type==="stomach"
                || setup.EventLedger.has(`${item.id}:recovery:${residentId}`))continue;
            if(S.record({id:`${item.id}:recovery:${residentId}`,source:"socialFabric021",
                family:"residentHealth",type:"residentRecovered",threadId:item.id,
                actorIds:[residentId],witnessIds:[residentId],knownTo:[],
                locationId:item.locationId,truth:{originId:item.id,day}}))count++;
        }
        return count;
    };
    S.waterAccountFor = function(person) {
        if(!S.present(person))return null;
        return S.waterState().incidents.slice().reverse().find(item=>
            item.status==="faulty" && S.day()-item.day<=16
            && person.state?.illness?.type==="stomach"
            && item.affectedIds.includes(person.id)
            && S.waterSymptomRecord(item,person.id)
            && !S.firsthand(S.waterSymptomRecord(item,person.id),person.id))||null;
    };
    S.waterHeard = function(item) {
        return Boolean(item && item.affectedIds.some(id=>S.waterSymptomRecord(item,id)
            && S.firsthand(S.waterSymptomRecord(item,id),id)));
    };
    S.waterInvestigationFor = function(person,phase="inspect") {
        if(!S.present(person))return null;
        const location=Number(setup.WorldState.locationId());
        if(Number(person.homeLocation)!==location)return null;
        return S.waterState().incidents.slice().reverse().find(item=>{
            if(item.status!=="faulty" || item.locationId!==location || !S.waterHeard(item))return false;
            const info=S.interventions().cases[item.id] || {};
            if(["inspect","inspectTank"].includes(phase))return !info.diagnosed
                && Number(info.lastInspectionDay||0)!==S.day();
            if(phase==="isolate")return !item.isolatedDay && Number(info.lastIsolateDay||0)!==S.day();
            if(phase==="repair"||phase==="cleanTank")return Boolean(info.diagnosed)
                && info.diagnosedCause===(phase==="repair"?"filterMeshBlocked":"cisternSediment")
                && Number(info.lastRepairDay||0)!==S.day();
            return false;
        })||null;
    };
    S.waterRecoveryFor = function(person) {
        if(!S.present(person))return null;
        return S.waterState().incidents.slice().reverse().find(item=>{
            const rec=setup.EventLedger.findRecord(`${item.id}:recovery:${person.id}`);
            return Boolean(rec && item.affectedIds.includes(person.id) && S.day()-rec.day<=60
                && S.day()>=rec.day && !S.firsthand(rec,person.id));
        })||null;
    };
    const itemIsolated=item=>Number(item?.isolatedDay||0)>0;
    S.observeWaterRendered = function(result,visibleText,person,meta) {
        if(!S.wasRenderedTo({result,visibleText,renderedPerson:person,meta,speakerId:meta.speaker}))return false;
        const incident=S.waterIncident(meta.id),speaker=S.person(meta.speaker);
        if(!incident || !S.present(speaker))return false;
        if(meta.phase==="waterRecovery") {
            if(Number(meta.day)!==S.day() || !incident.affectedIds.includes(speaker.id))return false;
            const rec=setup.EventLedger.findRecord(`${incident.id}:recovery:${speaker.id}`);
            if(!rec || S.firsthand(rec,speaker.id) || !S.waterRecoveryFor(speaker))return false;
            const repair=setup.EventLedger.findRecord(`${incident.id}:repaired`);
            if(Boolean(repair?.truth?.byPlayer && repair.actorIds?.includes(speaker.id))!==meta.thanked)return false;
            const ok=S.publishSpoken({eventId:rec.id,perception:{firsthand:true,
                sourceId:speaker.id,key:meta.thanked?"social021.waterRecoveryThanks":"social021.waterRecoveryNeutral",
                level:1},namedIds:[]});
            if(ok)meta.observed=true;
            return Boolean(ok);
        }
        if(incident.status!=="faulty")return false;
        if(meta.phase==="waterAsk") {
            const symptom=S.waterSymptomRecord(incident,speaker.id);
            if(!incident.affectedIds.includes(speaker.id) || !symptom
                || S.firsthand(symptom,speaker.id))return false;
            const ok=S.publishSpoken({eventId:symptom.id,perception:{firsthand:true,
                sourceId:speaker.id,key:"social021.waterSymptoms",level:1},namedIds:[]});
            if(ok)meta.observed=true;
            return Boolean(ok);
        }
        if(!S.waterHeard(incident) || Number(setup.WorldState.locationId())!==incident.locationId
            || Number(speaker.homeLocation)!==incident.locationId
            || (meta.day!=null && Number(meta.day)!==S.day())
            || (meta.locationId!=null && Number(meta.locationId)!==incident.locationId))return false;
        const cases=S.interventions().cases;
        const caseState=cases[incident.id]||{};
        if(["waterInspect","waterInspectTank"].includes(meta.phase)) {
            if(caseState.diagnosed || Number(caseState.lastInspectionDay||0)===S.day())return false;
            const cause=S.waterCause(incident);
            const site=meta.phase==="waterInspect"?"filterMeshBlocked":"cisternSediment";
            if(meta.identified && cause!==site)return false;
            const record=S.record({id:`${incident.id}:inspection:${S.day()}`,
                source:"socialFabric021",family:"residentHealth",type:"waterInspection",
                threadId:incident.id,actorIds:[speaker.id],witnessIds:[speaker.id],
                knownTo:["player"],locationId:incident.locationId,
                truth:{originId:incident.id,identified:meta.identified,
                    cause:meta.identified?cause:"unconfirmed",inspectedSite:site}});
            if(!record)return false;
            caseState.lastInspectionDay=S.day();caseState.diagnosed=Boolean(meta.identified);
            caseState.diagnosedCause=meta.identified?cause:null;
            cases[incident.id]=caseState;meta.observed=true;return true;
        }
        if(meta.phase==="waterIsolate") {
            if(itemIsolated(incident) || Number(caseState.lastIsolateDay||0)===S.day())return false;
            if(meta.success) {
                const rec=S.record({id:`${incident.id}:isolated`,source:"socialFabric021",
                    family:"residentHealth",type:"waterSupplyIsolated",threadId:incident.id,
                    actorIds:[speaker.id],witnessIds:[speaker.id],knownTo:["player"],
                    locationId:incident.locationId,truth:{originId:incident.id,day:S.day()}});
                if(!rec)return false;
                incident.isolatedDay=S.day();
            }
            caseState.lastIsolateDay=S.day();cases[incident.id]=caseState;
            meta.observed=true;return true;
        }
        if(["waterRepair","waterCleanTank"].includes(meta.phase)) {
            const expected=meta.phase==="waterRepair"?"filterMeshBlocked":"cisternSediment";
            if(!caseState.diagnosed || caseState.diagnosedCause!==expected
                || S.waterCause(incident)!==expected || Number(caseState.lastRepairDay||0)===S.day())return false;
            if(meta.success && !S.repairWaterIncident(incident,speaker,S.day(),true))return false;
            caseState.lastRepairDay=S.day();cases[incident.id]=caseState;
            if(meta.success) {
                // Only the actual collaborator remembers the player's repair;
                // the other victims remain uninformed until someone tells them.
                setup.SocialActions.changeRelation(speaker,{trust:6,respect:3,familiarity:2},{ignoreSocialCaps:true});
                setup.NPCMemory.record(speaker,{source:incident.id,
                    type:expected==="cisternSediment"?"cisternCleaned":"filterRepaired",
                    valence:1,weight:7,tags:["help","water","health"]});
            } else {
                S.record({id:`${incident.id}:repairFailed:${S.day()}`,
                    source:"socialFabric021",family:"residentHealth",type:"waterRepairFailed",
                    threadId:incident.id,actorIds:[speaker.id],witnessIds:[speaker.id],
                    knownTo:["player"],locationId:incident.locationId,
                    truth:{originId:incident.id,method:expected}});
            }
            meta.observed=true;return true;
        }
        return false;
    };

    setup.ConversationProviders.register({id:"social-fabric-021",priority:25,
        actionGroups(person){return S.actionGroups(person);},
        resolveAction(person,actionId){return S.act(person,actionId);}
    });
    const words={
        fr:{offer:"Lui proposer de parler à {other}",mediate:"Lui proposer une médiation (Persuasion)",
            inspect:"Examiner les restes du repas (Médecine, Conservation, Observation)",
            search:"Chercher l'objet disparu (Observation, Raisonnement)",
            objectFound:"« Ah. Il est là, derrière le tas d'affaires. Personne ne me l'a pris. Et moi qui ai accusé... Bon. Il va falloir que j'aille m'excuser. »",
            objectUncertain:"Vous fouillez ensemble, sans rien trouver qui dise où l'objet est passé.",
            unavailable:"« Il est trop tard pour en parler de cette façon. »",
            offerAccepted:"« Si vous voulez lui parler, allez-y. Mais ne déformez pas ce que j'ai dit. »",
            offerRefused:"« Non. Merci, mais non. C'est mon histoire, je la règle moi-même. »",
            success:"« Bon... Je vais essayer de lui parler. Ça ne veut pas dire que j'ai tout oublié. »",
            failure:"« De quoi vous vous mêlez ? On ne vous a rien demandé. Et l'autre n'a même pas eu le cran de venir en personne ! Allez, dehors. »",
            foodSpoiled:"Pas de sabotage : les restes ont tourné, tout simplement. Mal conservés. Le repas était avarié.",
            foodInconclusive:"Les symptômes sont là, mais impossible d'en trouver la cause. Les restes ne disent rien de clair."},
        en:{offer:"Offer to speak with {other}",mediate:"Attempt mediation (Persuasion)",
            inspect:"Inspect meal remains (Medicine, Preservation, Observation)",
            search:"Look for the missing object (Observation, Reasoning)",
            objectFound:"'Ah. There it is, behind the pile of stuff. Nobody took it. And I went and accused... Right. I'll have to go and apologise.'",
            objectUncertain:"You search together, but find nothing to say where the thing went.",
            unavailable:"'It's too late to settle this that way.'",
            offerAccepted:"'If you want to speak with them, go ahead. But don't twist what I said.'",
            offerRefused:"'No. Thanks, but no. It's my business; I'll sort it out myself.'",
            success:"'All right. I'll try speaking with them. That doesn't mean I've forgotten everything.'",
            failure:"'Who asked you to stick your nose in? Nobody. And the other one couldn't even be bothered to come in person! Go on, out.'",
            foodSpoiled:"No sabotage: the leftovers had simply turned. Badly stored. The meal was spoiled.",
            foodInconclusive:"The symptoms are there, but you can't pin down the cause. The leftovers tell you nothing clear."},
        es:{offer:"Ofrecerse a hablar con {other}",mediate:"Intentar mediar (Persuasión)",
            inspect:"Examinar los restos de la comida (Medicina, Conservación, Observación)",
            search:"Buscar el objeto desaparecido (Observación, Razonamiento)",
            objectFound:"«Ah. Aquí está, detrás del montón de cosas. Nadie me lo quitó. Y yo acusando... Bueno. Tendré que ir a disculparme».",
            objectUncertain:"Buscáis juntos, sin encontrar nada que indique adónde fue a parar el objeto.",
            unavailable:"«Ya es tarde para resolverlo así». ",
            offerAccepted:"«Si quieres hablar con esa persona, hazlo. Pero no tergiverses lo que dije». ",
            offerRefused:"«No. Gracias, pero no. Es asunto mío y lo arreglo yo».",
            success:"«Está bien. Intentaré hablar. Eso no significa que haya olvidado lo que ocurrió». ",
            failure:"«¿Quién te ha pedido que te metas? Nadie. ¡Y ni siquiera ha tenido el valor de venir en persona! Venga, fuera».",
            foodSpoiled:"No hay sabotaje: las sobras simplemente se habían echado a perder. Mal conservadas. La comida estaba estropeada.",
            foodInconclusive:"Los síntomas están ahí, pero no logras dar con la causa. Las sobras no dicen nada claro."},
        hu:{offer:"Felajánlani, hogy beszélsz {other} személlyel",mediate:"Közvetítést ajánlani (Meggyőzés)",
            inspect:"Megvizsgálni az ételmaradékot (Orvoslás, Tartósítás, Megfigyelés)",
            search:"Megkeresni az eltűnt tárgyat (Megfigyelés, Következtetés)",
            objectFound:"„Ó. Itt van, a kupac holmi mögött. Senki sem vette el. Én meg vádaskodtam... Na jó. Bocsánatot kell kérnem.”",
            objectUncertain:"Együtt keresgéltek, de semmi sem utal rá, hová tűnt a tárgy.",
            unavailable:"„Ehhez már túl késő.”",
            offerAccepted:"„Ha beszélni akarsz vele, tedd meg. De ne forgasd ki, amit mondtam.”",
            offerRefused:"„Nem. Kösz, de nem. Az én ügyem, majd elintézem magam.”",
            success:"„Rendben. Megpróbálok beszélni vele. Attól még nem felejtettem el mindent.”",
            failure:"„Ki kért, hogy beleüsd az orrod? Senki. És a másik még személyesen sem mert idejönni! Na, kifelé.”",
            foodSpoiled:"Nem szabotázs: a maradék egyszerűen megromlott. Rosszul tárolták. Az étel romlott volt.",
            foodInconclusive:"A tünetek megvannak, de az okukat nem sikerül kideríteni. A maradékból semmi biztos nem derül ki."}
    };
    for(const [lang,values] of Object.entries(words))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
    const waterCopy={
        fr:{waterAsk:"Lui demander comment ça va (santé du quartier)",
            waterSymptoms:"« Ça fait des jours que j’ai mal au ventre. Les voisins aussi, la moitié du couloir. Je ne sais pas d’où ça vient. »",
            waterInspect:"Examiner le filtre du quartier (Observation, Médecine, Raisonnement)",
            waterRepair:"Tenter de remettre le filtre en état (Mécanique, Artisanat)",
            waterIdentified:"La maille du filtre est bouchée, et l’eau le contourne par une conduite crasseuse. Voilà sans doute d’où viennent les maladies. Il faut réparer.",
            waterUnknown:"Vous suivez les conduites d'un bout à l'autre sans trouver ce qui rend les gens malades.",
            waterFixed:"Vous remettez la maille en place et l'eau repasse par le filtre. Les malades, eux, mettront encore du temps à se remettre.",
            waterFailed:"Le filtre ne veut rien savoir. Aujourd’hui, vous n’arrivez pas à rendre l’eau sûre."},
        en:{waterAsk:"Ask about their health and the neighbourhood",
            waterSymptoms:"'My stomach's been bad for days. The neighbours too, half the corridor. I don't know where it's coming from.'",
            waterInspect:"Examine the district filter (Observation, Medicine, Reasoning)",
            waterRepair:"Try to restore the filter (Mechanics, Crafting)",
            waterIdentified:"The filter mesh is clogged, and the water bypasses it through a filthy pipe. That's most likely where the sickness comes from. It needs fixing.",
            waterUnknown:"You follow the pipes from one end to the other without finding what's making people ill.",
            waterFixed:"You seat the mesh back in place and the water runs through the filter again. The sick will still need time to recover.",
            waterFailed:"The filter won't give. You can't get the water running safe today."},
        es:{waterAsk:"Preguntar por su salud y la del barrio",
            waterSymptoms:"«Llevo días con dolor de barriga. Los vecinos también, medio pasillo. No sé de dónde viene».",
            waterInspect:"Examinar el filtro del barrio (Observación, Medicina, Razonamiento)",
            waterRepair:"Intentar reparar el filtro (Mecánica, Artesanía)",
            waterIdentified:"La malla del filtro está atascada y el agua lo rodea por un conducto mugriento. Seguramente de ahí vienen las enfermedades. Hay que repararlo.",
            waterUnknown:"Seguís las tuberías de punta a punta sin dar con lo que enferma a la gente.",
            waterFixed:"Volvéis a colocar la malla y el agua pasa de nuevo por el filtro. Los enfermos aún tardarán en reponerse.",
            waterFailed:"El filtro no cede. Hoy no conseguís que el agua salga segura."},
        hu:{waterAsk:"Érdeklődni az egészségéről és a környékről",
            waterSymptoms:"„Napok óta fáj a hasam. A szomszédoknak is, a fél folyosónak. Nem tudom, honnan jön ez.”",
            waterInspect:"Megvizsgálni a kerületi szűrőt (Megfigyelés, Orvoslás, Következtetés)",
            waterRepair:"Megpróbálni megjavítani a szűrőt (Mechanika, Kézművesség)",
            waterIdentified:"A szűrőháló eldugult, a víz egy mocskos vezetéken kerüli meg a szűrőt. Valószínűleg innen erednek a betegségek. Meg kell javítani.",
            waterUnknown:"Végigkövetitek a csöveket, de nem találjátok, mi betegíti meg az embereket.",
            waterFixed:"Visszaillesztitek a hálót, és a víz újra a szűrőn át folyik. A betegeknek még idő kell, hogy felépüljenek.",
            waterFailed:"A szűrő nem enged. Ma nem sikerül biztonságossá tennetek a vizet."}
    };
    for(const [lang,values] of Object.entries(waterCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;

    // Same four-language conversation contract for the alternative cause,
    // temporary isolation, and persistent personal health recovery.
    const waterExtendedCopy={
        fr:{waterInspectTank:"Examiner la citerne du quartier (Observation, Médecine, Raisonnement)",
            waterCleanTank:"Assainir la citerne contaminée (Mécanique, Artisanat)",
            waterIsolate:"Isoler provisoirement la conduite suspecte (Mécanique, Persuasion)",
            waterRecovery:"Lui demander des nouvelles de sa santé",
            waterTankIdentified:"Le filtre fait son travail. C'est la citerne : un dépôt s'est formé au fond et contamine l'eau. Voilà sans doute l'origine des maladies. Il faut l'assainir.",
            waterWrongSite:"Vous examinez l'installation sous tous les angles : rien ne cloche de ce côté. Les malades ont peut-être attrapé ça ailleurs.",
            waterIsolated:"Vous obtenez qu'on ferme la conduite suspecte en attendant une réparation. Elle ne rendra plus personne malade, mais la panne, elle, est toujours là.",
            waterIsolationFailed:"Personne ne veut couper cette conduite aujourd'hui. L'eau suspecte continue de couler.",
            waterTankCleaned:"Vous récurez la citerne jusqu'au fond. Son eau ne devrait plus rendre personne malade, mais ceux qui le sont déjà devront encore se remettre.",
            waterTankCleanFailed:"La citerne est trop encrassée, vous n'en venez pas à bout aujourd'hui. Les habitants continuent d'y puiser.",
            waterRecoveryThanks:"« Je tiens enfin debout. Et je sais que vous y êtes pour quelque chose, si l'eau est redevenue buvable. Merci. Vraiment. »",
            waterRecoveryNeutral:"« Je tiens enfin debout. Quelqu'un a dû arranger quelque chose avec l'eau, je ne sais pas quoi. En tout cas, ça va mieux. »"},
        en:{waterInspectTank:"Inspect the neighbourhood cistern (Observation, Medicine, Reasoning)",
            waterCleanTank:"Clean the contaminated cistern (Mechanics, Crafting)",
            waterIsolate:"Temporarily isolate the suspect water line (Mechanics, Persuasion)",
            waterRecovery:"Ask how they're getting over the illness",
            waterTankIdentified:"The filter is doing its job. It's the cistern: a deposit has built up at the bottom and is fouling the water. That's most likely the source of the sickness. It needs cleaning.",
            waterWrongSite:"You go over the installation from every angle: nothing's wrong here. The sickness may be coming from somewhere else.",
            waterIsolated:"You get the suspect pipe shut off until it can be repaired. It won't make anyone else sick, but the fault itself is still there.",
            waterIsolationFailed:"Nobody will shut off that pipe today. The suspect water keeps running.",
            waterTankCleaned:"You scrub the cistern down to the bottom. Its water shouldn't make anyone else sick, but those already ill will still need to recover.",
            waterTankCleanFailed:"The cistern is too fouled; you can't get it clean today. People keep drawing water from it.",
            waterRecoveryThanks:"'I can finally stand up straight. And I know you had a hand in making the water drinkable again. Thank you. Really.'",
            waterRecoveryNeutral:"'I can finally stand up straight. Someone must have fixed something with the water, I don't know what. Anyway, I'm better.'"},
        es:{waterInspectTank:"Examinar la cisterna del barrio (Observación, Medicina, Razonamiento)",
            waterCleanTank:"Limpiar la cisterna contaminada (Mecánica, Artesanía)",
            waterIsolate:"Aislar temporalmente la tubería sospechosa (Mecánica, Persuasión)",
            waterRecovery:"Preguntar cómo se está recuperando de la enfermedad",
            waterTankIdentified:"El filtro hace su trabajo. Es la cisterna: se ha formado un depósito en el fondo que contamina el agua. Seguramente ahí está el origen de las enfermedades. Hay que sanearla.",
            waterWrongSite:"Revisáis la instalación desde todos los ángulos: aquí no falla nada. Puede que la enfermedad venga de otra parte.",
            waterIsolated:"Conseguís que cierren la tubería sospechosa hasta que la reparen. Ya no enfermará a nadie más, pero la avería sigue ahí.",
            waterIsolationFailed:"Hoy nadie quiere cerrar esa tubería. El agua sospechosa sigue corriendo.",
            waterTankCleaned:"Fregáis la cisterna hasta el fondo. Su agua ya no debería enfermar a nadie, pero los que ya están enfermos aún tienen que recuperarse.",
            waterTankCleanFailed:"La cisterna está demasiado sucia; hoy no conseguís limpiarla. La gente sigue sacando agua de ella.",
            waterRecoveryThanks:"«Por fin me tengo en pie. Y sé que tuviste algo que ver con que el agua vuelva a ser potable. Gracias. De verdad».",
            waterRecoveryNeutral:"«Por fin me tengo en pie. Alguien habrá arreglado algo del agua, no sé qué. El caso es que estoy mejor»."},
        hu:{waterInspectTank:"Megvizsgálni a környék víztárolóját (Megfigyelés, Orvoslás, Következtetés)",
            waterCleanTank:"Megtisztítani a szennyezett víztárolót (Mechanika, Kézművesség)",
            waterIsolate:"Ideiglenesen elzárni a gyanús vízvezetéket (Mechanika, Meggyőzés)",
            waterRecovery:"Megkérdezni, hogyan épül fel a korábbi betegségéből",
            waterTankIdentified:"A szűrő rendben működik. A víztárolóval van baj: az alján lerakódás keletkezett, és az szennyezi a vizet. Valószínűleg ez okozza a betegségeket. Meg kell tisztítani.",
            waterWrongSite:"Minden oldalról átnézitek a berendezést: itt nincs semmi hiba. Lehet, hogy a betegség máshonnan ered.",
            waterIsolated:"Eléritek, hogy a javításig elzárják a gyanús vezetéket. Több embert már nem betegít meg, de a hiba attól még megvan.",
            waterIsolationFailed:"Ma senki sem hajlandó elzárni azt a vezetéket. A gyanús víz tovább folyik.",
            waterTankCleaned:"Fenékig kisúroljátok a víztárolót. A vize már nem betegít meg senkit, de akik már betegek, azoknak még fel kell épülniük.",
            waterTankCleanFailed:"A víztároló túlságosan elszennyeződött, ma nem bírtok vele. Az emberek továbbra is abból merítenek.",
            waterRecoveryThanks:"„Végre megállok a lábamon. És tudom, hogy neked is közöd van ahhoz, hogy újra iható a víz. Köszönöm. Tényleg.”",
            waterRecoveryNeutral:"„Végre megállok a lábamon. Valaki biztos megjavított valamit a vízzel, nem tudom, mit. Mindenesetre jobban vagyok.”"}
    };
    for(const [lang,values] of Object.entries(waterExtendedCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;

    const foodCopy={
        fr:{"npc.autonomy.account.suspectedFood.actor":"« J'ai été malade après le repas. {target} s'en occupait. Je sais bien que ça ne prouve rien. J'arrive pas à m'empêcher de faire le rapprochement. »",
            "npc.autonomy.account.suspectedFood.target":"« {actor} est malade et soupçonne le repas. Donc moi. J'ai pas mis quelque chose dans son bol. Je voudrais qu'on vérifie avant de me regarder comme ça. »",
            "npc.autonomy.rumour.suspectedFood":"{actor} a été malade après un repas et soupçonne {target}. Pour l'instant, personne n'a examiné les restes."},
        en:{"npc.autonomy.account.suspectedFood.actor":"\"I was ill after the meal. {target} was handling it. I know that proves nothing. Can't stop myself making the connection.\"",
            "npc.autonomy.account.suspectedFood.target":"\"{actor} is ill and suspects the meal. Which means me. I didn't put anything in the bowl. Wish someone would check before looking at me like that.\"",
            "npc.autonomy.rumour.suspectedFood":"{actor} fell ill after a meal and suspects {target}. So far, nobody has examined the leftovers."},
        es:{"npc.autonomy.account.suspectedFood.actor":"«Me puse mal después de comer. {target} se ocupaba de la comida. Sé que eso no demuestra nada. No puedo evitar relacionarlo.»",
            "npc.autonomy.account.suspectedFood.target":"«{actor} se encuentra mal y sospecha de la comida. O sea, de mí. No puse nada en su cuenco. Quiero que se compruebe antes de que me miren así.»",
            "npc.autonomy.rumour.suspectedFood":"{actor} enfermó después de una comida y sospecha de {target}. De momento, nadie ha examinado las sobras."},
        hu:{"npc.autonomy.account.suspectedFood.actor":"„Rosszul lettem az étel után. {target} foglalkozott vele. Tudom, hogy ez semmit sem bizonyít. Mégsem tudom nem összekapcsolni a kettőt.”",
            "npc.autonomy.account.suspectedFood.target":"„{actor} rosszul van, és az ételre gyanakszik. Vagyis rám. Nem tettem semmit a táljába. Jó lenne utánanézni, mielőtt így néznek rám.”",
            "npc.autonomy.rumour.suspectedFood":"{actor} megbetegedett egy étkezés után, és {target} személyre gyanakszik. Egyelőre senki sem vizsgálta meg a maradékot."}
    };
    for(const [lang,values] of Object.entries(foodCopy))
        Object.assign(setup.translations[lang],values);


    // v0.2.033: one investigation contract shared by adult and youth accounts.
    Object.assign(setup.translations.fr, {
  "npc.autonomy.account.misplacedObject.actor": "« Un objet a disparu. J'ai tout de suite pensé à {target}. C'est pas très juste, peut-être. J'ai une idée dans la tête, pas une preuve dans la main. »",
  "npc.autonomy.account.misplacedObject.target": "« {actor} a perdu quelque chose, et me voilà dans l'histoire. J'aimerais bien qu'on cherche l'objet avec autant d'énergie qu'un coupable. »",
  "npc.autonomy.rumour.misplacedObject": "{actor} a perdu quelque chose et soupçonne {target}. Pour l'instant, on n'a retrouvé ni l'objet ni la moindre preuve.",
  "npc.autonomy.account.objectFound.actor": "« J'ai retrouvé l'objet. {target} n'y était pour rien. Ça me soulage, mais maintenant il faut que je ravale ce que j'ai laissé entendre. »",
  "npc.autonomy.account.objectFound.target": "« L'objet de {actor} a été retrouvé. Bien. J'aimerais que la fin de l'histoire circule aussi vite que le soupçon. »",
  "youth209.account.begin.misplacedObject.actor": "« J’avais posé mon truc pendant la corvée, et pouf, plus rien. J’ai dit que c’était {other}. En vrai, j’en sais rien. »",
  "youth209.account.begin.misplacedObject.target": "« {other} raconte partout que j’ai pris son truc. Dire, c’est pas prouver. »",
  "youth209.account.outcome.foundObject.actor": "« Je l’ai retrouvé, mon truc. Personne ne l’avait pris, et surtout pas {other}. Je me sens bête. »",
  "youth209.account.outcome.foundObject.target": "« {other} a retrouvé son truc. Tout ce cirque pour rien. J’attends encore des excuses. »",
  "youth209.rumour.misplacedObject": "Il se dit que {actor} soupçonne {target} après la disparition d’un objet."
});
    Object.assign(setup.translations.en, {
  "npc.autonomy.account.misplacedObject.actor": "\"An object went missing. I immediately thought of {target}. Not very fair, perhaps. I've got an idea in my head, not proof in my hand.\"",
  "npc.autonomy.account.misplacedObject.target": "\"{actor} lost something, and now I'm in the story. Wish people would look for the object as hard as they look for someone to blame.\"",
  "npc.autonomy.rumour.misplacedObject": "{actor} has lost something and suspects {target}. So far, neither the object nor any proof has turned up.",
  "npc.autonomy.account.objectFound.actor": "\"I found the object. {target} had nothing to do with it. I'm relieved, but now I have to swallow what I implied.\"",
  "npc.autonomy.account.objectFound.target": "\"{actor}'s object turned up. Good. I'd like the ending to travel as fast as the suspicion did.\"",
  "youth209.account.begin.misplacedObject.actor": "'I'd put my thing down during chores and, poof, gone. I said it was {other}. Honestly, I've no idea.'",
  "youth209.account.begin.misplacedObject.target": "'{other}'s telling everyone I took their thing. Saying isn't proving.'",
  "youth209.account.outcome.foundObject.actor": "'I found my thing. Nobody had taken it, least of all {other}. I feel stupid.'",
  "youth209.account.outcome.foundObject.target": "'{other} found their thing. All that fuss for nothing. I'm still waiting for an apology.'",
  "youth209.rumour.misplacedObject": "People say {actor} suspects {target} after an object went missing."
});
    Object.assign(setup.translations.es, {
  "npc.autonomy.account.misplacedObject.actor": "«Desapareció un objeto. Pensé enseguida en {target}. Quizá no sea muy justo. Tengo una idea en la cabeza, no una prueba en la mano.»",
  "npc.autonomy.account.misplacedObject.target": "«{actor} perdió algo y ya estoy en la historia. Ojalá se buscara el objeto con las mismas ganas que un culpable.»",
  "npc.autonomy.rumour.misplacedObject": "{actor} ha perdido algo y sospecha de {target}. De momento no han aparecido ni el objeto ni ninguna prueba.",
  "npc.autonomy.account.objectFound.actor": "«Encontré el objeto. {target} no tenía nada que ver. Me alivia, pero ahora tengo que tragarme lo que insinué.»",
  "npc.autonomy.account.objectFound.target": "«Apareció el objeto de {actor}. Bien. Me gustaría que el final corriera tanto como la sospecha.»",
  "youth209.account.begin.misplacedObject.actor": "«Dejé mi cosa a un lado durante la tarea y, puf, desapareció. Dije que había sido {other}. La verdad, no tengo ni idea».",
  "youth209.account.begin.misplacedObject.target": "«{other} va diciendo por ahí que le quité sus cosas. Decirlo no es probarlo».",
  "youth209.account.outcome.foundObject.actor": "«Encontré mi cosa. Nadie la había cogido, y menos {other}. Me siento idiota».",
  "youth209.account.outcome.foundObject.target": "«{other} encontró sus cosas. Tanto lío para nada. Todavía espero una disculpa».",
  "youth209.rumour.misplacedObject": "Dicen que {actor} sospecha de {target} por un objeto desaparecido."
});
    Object.assign(setup.translations.hu, {
  "npc.autonomy.account.misplacedObject.actor": "„Eltűnt egy tárgy. Rögtön {target} jutott eszembe. Talán nem túl igazságos. Gondolat van a fejemben, nem bizonyíték a kezemben.”",
  "npc.autonomy.account.misplacedObject.target": "„{actor} elvesztett valamit, és máris benne vagyok a történetben. Bárcsak a tárgyat is olyan lelkesen keresnék, mint a bűnöst.”",
  "npc.autonomy.rumour.misplacedObject": "{actor} elvesztett valamit, és {target} személyre gyanakszik. Egyelőre sem a tárgy, sem bizonyíték nem került elő.",
  "npc.autonomy.account.objectFound.actor": "„Megtaláltam a tárgyat. {target} semmiről sem tehetett. Megkönnyebbültem, de most vissza kell nyelnem, amit sejtettem.”",
  "npc.autonomy.account.objectFound.target": "„{actor} tárgya előkerült. Jó. Szeretném, ha a történet vége is olyan gyorsan terjedne, mint a gyanú.”",
  "youth209.account.begin.misplacedObject.actor": "„Munka közben letettem a holmimat, és puff, eltűnt. Azt mondtam, {other} volt. Igazából fogalmam sincs.”",
  "youth209.account.begin.misplacedObject.target": "„{other} mindenkinek azt mondja, hogy elvettem a holmiját. Mondani könnyű, bizonyítani nehezebb.”",
  "youth209.account.outcome.foundObject.actor": "„Megtaláltam a holmimat. Senki sem vette el, főleg nem {other}. Hülyén érzem magam.”",
  "youth209.account.outcome.foundObject.target": "„{other} megtalálta a holmiját. Ekkora felhajtás a semmiért. Még mindig várom, hogy bocsánatot kérjen.”",
  "youth209.rumour.misplacedObject": "Azt beszélik, hogy {actor} {target} személyre gyanakszik egy eltűnt tárgy miatt."
});

})();
