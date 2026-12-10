"use strict";
/* Public gatherings — v040.
 * Existing public event engine, Gazette, Tasks, WorldTimeHooks and EventLedger;
 * NEVER a second event engine, private quest catalogue or population.
 * A published date enters the player's journal only when visibly read/heard.
 * Gatherings continue without the player, and silent Bourdon is not foretold.
 */
setup.CommunityLife = setup.CommunityLife || {};
(() => {
    const C = setup.CommunityLife;
    C.TYPES = Object.freeze(["satire", "tradition", "insects", "petition", "worksite", "expedition", "fauna", "belief", "humSilence"]);
    C.DEFINITIONS = Object.freeze({
        satire: {locationId:4,hour:18,duration:120,skill:"oratory",second:"persuasion",topic:"culture"},
        tradition: {locationId:10,hour:19,duration:120,skill:"empathy",second:"oratory",topic:"social"},
        insects: {locationId:5,hour:15,duration:105,skill:"trapping",second:"appraisal",topic:"culture"},
        petition: {locationId:4,hour:16,duration:105,skill:"oratory",second:"reasoning",topic:"authority"},
        worksite: {locationId:8,hour:15,duration:105,skill:"crafting",second:"mechanics",topic:"materials"},
        expedition: {locationId:2,hour:15,duration:105,skill:"navigation",second:"observation",topic:"expedition"},
        fauna: {locationId:4,hour:16,duration:105,skill:"observation",second:"trapping",topic:"bestiary"},
        belief: {locationId:12,hour:19,duration:120,skill:"empathy",second:"mycology",topic:"faction"}
    });
    C.HUM = Object.freeze({type:"humSilence",locationId:0,hour:15,duration:180,skill:"composure",second:"mycology",topic:"hum"});
    C.STATE_KEY = "communityGatherings040";
    C.section = function () {
        const threads = setup.ContextEvents.ensure().threads;
        if (!threads[C.STATE_KEY] || typeof threads[C.STATE_KEY] !== "object")
            threads[C.STATE_KEY] = {serial:0,plans:[],lastPreparedDay:0};
        const s=threads[C.STATE_KEY];
        if (!Array.isArray(s.plans)) s.plans=[];
        s.serial=Math.max(0,Number(s.serial)||0);
        return s;
    };
    C.clock = () => ({day:setup.WorldState.currentDay(),hour:setup.WorldState.currentHour(),minute:setup.WorldState.currentMinute()});
    C.absolute = (day,hour=0,minute=0) => (Math.max(1,Number(day)||1)-1)*1440+Number(hour)*60+Number(minute);
    C.now = () => setup.WorldState.absoluteMinute();
    C.spec = type => type==="humSilence"?C.HUM:C.DEFINITIONS[type];
    C.rand = label => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:public040:${label}`);
    C.last = () => C.section().plans[C.section().plans.length-1] || null;
    C.planById = id => C.section().plans.find(p=>p.id===String(id)) || null;
    C.active = () => C.section().plans.find(p=>p.status==="announced"||p.status==="happening") || null;
    C.taskId = plan => `rendezvous:public040:${plan.id}`;
    C.people = (location,adultsOnly=false) => setup.NPC.presentAt(location,{includePrivate:false})
        .filter(p=>p && p.alive!==false && (!adultsOnly || Number(p.age)>=18));
    C.valid = plan => Boolean(plan && C.spec(plan.type) && plan.status!="cancelled");
    C.venueNames = plan => (plan.actorIds || []).map(id=>setup.NPC.personById(id)).filter(p=>p&&p.alive!==false);
    C.eligibility = plan => {
        if (!C.valid(plan) || plan.status!=="happening") return false;
        const at=C.now();
        return at>=plan.begin && at<plan.end &&
            (plan.type==="humSilence" || Number(setup.WorldState.locationId())===plan.locationId);
    };
    C.dateVars = plan => {
        const place=plan.locationId?setup.World.locationName(plan.locationId):setup.t("public040.place.everywhere");
        const language=setup.getLanguage?.()||"en";
        // A location label is not automatically a grammatical prepositional phrase.
        // Public notices use the map's actual grammatical venues; the old
        // prefix test wrongly wrote "au manufacture" and "à Place centrale".
        const frVenues={
            1:["à l’entrée et à la caserne","près de l’entrée et de la caserne"],
            2:["dans la cour des expéditions","près de la cour des expéditions"],
            3:["à l’infirmerie","près de l’infirmerie"],
            4:["sur la place centrale","près de la place centrale"],
            5:["à la manufacture d’insectes","près de la manufacture d’insectes"],
            6:["à la manufacture du mycélium","près de la manufacture du mycélium"],
            7:["aux entrepôts","près des entrepôts"],
            8:["aux ateliers et à la forge","près des ateliers et de la forge"],
            9:["au restaurant commun","près du restaurant commun"],
            10:["dans les quartiers bas","près des quartiers bas"],
            11:["à la maison du Conseil","près de la maison du Conseil"],
            12:["à la maison des assemblées","près de la maison des assemblées"],
            13:["dans les quartiers hauts","près des quartiers hauts"]
        };
        const phrase=language==="fr" ? frVenues[Number(plan.locationId)] : null;
        const lower=String(place).toLocaleLowerCase("fr");
        const atPlace=phrase?.[0] || (language==="fr"?`à ${lower}`:place);
        const nearPlace=phrase?.[1] || (language==="fr"?`près de ${lower}`:place);
        return {date:setup.GameCalendar.formatDate(plan.day),time:`${String(plan.hour).padStart(2,"0")}:00`,
            place,atPlace,nearPlace};
    };
    C.announce = function(plan) {
        if (!plan || plan.type==="humSilence" || plan.noticePublished) return null;
        const keys=`public040.${plan.type}`;
        const fact=setup.Rumours.publishFact({
            id:`public040:notice:${plan.id}`, source:"public040", day:setup.WorldState.currentDay(),
            expiresDay:plan.day, key:`${keys}.notice`, gazetteKey:`${keys}.gazette`,
            values:C.dateVars(plan), topics:[C.spec(plan.type).topic,"social"],
            importance:10, scope:"bastion", reliability:"confirmed", gazetteVisibility:1,
            originLocation:plan.locationId, recordPublication:false
        });
        plan.noticePublished=true;
        return fact;
    };
    C.createNext = function() {
        const s=C.section();
        if (!setup.WorldState.hasSeenMap() || C.active()) return null;
        const day=setup.WorldState.currentDay();
        if(day<2)return null;
        const serial=++s.serial;
        // One organized meeting roughly every 10–15 days; never a daily quest.
        const interval=serial===1?6:10+Math.floor(C.rand(`gap:${serial}`)*6);
        const prev=s.plans.length?s.plans[s.plans.length-1].day:day;
        const eventDay=Math.max(day+5,prev+interval);
        // Distinct themes before repetition, with deterministic seed-specific order.
        const offset=Math.floor(C.rand("rotation")*C.TYPES.length);
        const type=serial===1?"satire":C.TYPES[1+(offset+serial-2)%(C.TYPES.length-1)];
        const spec=C.spec(type);
        const plan={id:`public040:${serial}`,type,day:eventDay,hour:spec.hour,
            locationId:spec.locationId,begin:C.absolute(eventDay,spec.hour),end:C.absolute(eventDay,spec.hour)+spec.duration,
            status:"announced",actorIds:[],participants:[],noticePublished:false,noticeKnown:false,seenByPlayer:false};
        s.plans.push(plan);
        s.plans=s.plans.slice(-14);
        C.announce(plan);
        return plan;
    };
    C.prepare = function() {
        if(!setup.WorldState.hasSeenMap())return null;
        const day=setup.WorldState.currentDay();
        const s=C.section();
        if(s.lastPreparedDay!==day)s.lastPreparedDay=day;
        if(!C.active())C.createNext();
        return C.active();
    };
    C.begin = function(plan) {
        if(!plan || plan.status!=="announced")return false;
        const spec=C.spec(plan.type);
        const attendees = plan.type==="humSilence" ? [] : C.people(plan.locationId,false);
        if(plan.type!=="humSilence" && attendees.length<2) {
            plan.status="cancelled";C.cleanupTask(plan);return false;
        }
        const ordered=attendees.map(p=>({id:p.id,v:C.rand(`${plan.id}:${p.id}`)})).sort((a,b)=>a.v-b.v);
        const principal=ordered.slice(0,Math.min(5,ordered.length)).map(x=>x.id);
        plan.participants=ordered.map(x=>x.id);
        // The crowd does not have one collective opinion: its existing members
        // bring their own caution, appetite for risk and institutional ties.
        const controversial=["satire","petition","belief","humSilence"].includes(plan.type);
        plan.stances={};
        if(controversial){
            ordered.forEach(({id})=>{
                const person=setup.NPC.personById(id);
                if(!person)return;
                const risk=setup.NPCBehaviour.dimension(person,"riskTolerance");
                const fear=setup.NPCBehaviour.dimension(person,"fearfulness");
                const institution=Number(person.workLocation)===11?-28:0;
                const score=risk-fear+institution+Math.round((C.rand(`${plan.id}:stance:${id}`)-.5)*50);
                plan.stances[id]=score>=0?"support":"oppose";
            });
        }
        const supporter=ordered.find(x=>plan.stances[x.id]==="support");
        const opponent=ordered.find(x=>plan.stances[x.id]==="oppose");
        plan.actorIds=controversial && supporter && opponent
            ? [supporter.id,opponent.id,...principal.filter(id=>id!==supporter.id&&id!==opponent.id)].slice(0,5)
            :principal;
        plan.status="happening";
        setup.EventLedger.emit({id:`${plan.id}:began`,source:"public040",family:"publicGathering",
            type:"gatheringBegan",actorIds:principal,locationId:plan.locationId||4,
            truth:{kind:plan.type,day:plan.day,hour:plan.hour,count:attendees.length},
            knownTo:[]});
        if(plan.type==="humSilence") {
            // Use the existing physiological/industrial Hum system, not
            // a second interpretation of the physical anomaly.
            if(setup.HumActivity && typeof setup.HumActivity.applyShift==="function")setup.HumActivity.applyShift("silence");
            // The absence is physical, not proof of any priest's explanation.
            setup.Rumours.publishFact({id:`${plan.id}:silence`,source:"public040",day:plan.day,
                key:"public040.humSilence.notice",gazetteKey:"public040.humSilence.gazette",
                topics:["hum","religion","social"],importance:10,scope:"bastion",
                reliability:"confirmed",truth:"confirmed",gazetteVisibility:1,recordPublication:false,
                durationDays:3});
            if(setup.SceneAudio&&typeof setup.SceneAudio.sync==="function" && typeof document!=="undefined")setup.SceneAudio.sync();
        }
        return true;
    };
    C.cleanupTask = function(plan) {
        const tasks=setup.WorldState.tasks();
        const at=tasks.findIndex(t=>t && t.id===C.taskId(plan) && t.status==="active");
        if(at>=0)tasks.splice(at,1); // missed optional event is never a failed quest
    };
    C.reaction = function(plan,actorIds) {
        if(!Array.isArray(actorIds)||actorIds.length<2)return null;
        const people=actorIds.map(id=>setup.NPC.personById(id)).filter(p=>p&&p.alive!==false);
        if(people.length<2)return null;
        const [a,b]=people;
        const dissent=Boolean(plan.stances && plan.stances[a.id] && plan.stances[b.id]
            && plan.stances[a.id]!==plan.stances[b.id]);
        if(setup.SocialFabric?.link){
            setup.SocialFabric.link(a,b,dissent?{trust:-1,resentment:2}:{familiarity:2,trust:1},
                dissent?{trust:-1,resentment:2}:{familiarity:2,trust:1});
        }
        return {a:a.id,b:b.id,mixed:dissent,stances:plan.stances?{a:plan.stances[a.id],b:plan.stances[b.id]}:{}};
    };
    C.finishWorld = function(plan) {
        if(!plan || !["announced","happening"].includes(plan.status))return false;
        if(plan.status==="announced") {
            // A skipped time window cannot retroactively cast an audience
            // from NPCs who are present days later.
            plan.status="lapsed";C.cleanupTask(plan);return false;
        }
        if(plan.status==="cancelled")return false;
        const attendees=plan.actorIds||[];
        const roll=C.rand(`${plan.id}:worldOutcome`);
        plan.outcome=plan.seenByPlayer?plan.outcome:(roll<.33?"unsettled":roll<.67?"mixed":"continued");
        if(!plan.socialApplied){plan.social=C.reaction(plan,attendees);plan.socialApplied=true;}
        plan.status="finished";
        setup.EventLedger.emit({id:`${plan.id}:ended`,source:"public040",family:"publicGathering",
            type:"gatheringEnded",actorIds:attendees,locationId:plan.locationId||4,
            truth:{kind:plan.type,outcome:plan.outcome,day:plan.day,playedOut:plan.seenByPlayer,
                participantIds:attendees.slice(),social:plan.social},knownTo:[]});
        if(["satire","humSilence"].includes(plan.type)) {
            // Only a small number of genuinely public incidents merit a
            // later Gazette recap. Reading it is optional and observable.
            setup.Rumours.publishFact({id:`public040:recap:${plan.id}`,source:"public040",
                day:setup.WorldState.currentDay(),durationDays:4,
                key:`public040.${plan.type}.recap`,gazetteKey:`public040.${plan.type}.recap`,
                values:{date:setup.GameCalendar.formatDate(plan.day)},
                importance:9,scope:"bastion",reliability:"confirmed",
                gazetteVisibility:1,recordPublication:false});
        }
        C.cleanupTask(plan);
        if(plan.type==="humSilence" && setup.SceneAudio&&typeof setup.SceneAudio.sync==="function" && typeof document!=="undefined")setup.SceneAudio.sync();
        if(setup.WorldDiscoveries?.onPublicGathering)setup.WorldDiscoveries.onPublicGathering(plan);
        return true;
    };
    C.tick = function() {
        if(!setup.WorldState.hasSeenMap())return;
        const p=C.prepare();
        if(!p)return;
        const t=C.now();
        if(t>=p.end) {C.finishWorld(p);return;}
        if(t>=p.begin && p.status==="announced")C.begin(p);
    };
    C.humSilentNow = function() {
        const p=C.active();return Boolean(p && p.type==="humSilence" && p.status==="happening" && C.now()>=p.begin && C.now()<p.end);
    };
    C.recapFact = id => {
        const match=/^public040:recap:(public040:\d+)$/.exec(String(id||""));
        return match?C.planById(match[1]):null;
    };
    C.noticeFact = id => {
        const match=/^public040:notice:(public040:\d+)$/.exec(String(id||""));
        return match?C.planById(match[1]):null;
    };
    C.task = function(plan) {
        return {id:C.taskId(plan),type:"optionalPublicGathering",meetingDay:plan.day,
            locationId:plan.locationId,titleKey:`public040.${plan.type}.title`,
            descriptionKey:"public040.task.description",descriptionValues:C.dateVars(plan),
            deadline:{day:plan.day,hour:plan.hour+Math.ceil((plan.end-plan.begin)/60),minute:0},status:"active"};
    };
    C.discover = function(plan,how) {
        if(!plan || plan.type==="humSilence" || plan.status==="cancelled"||plan.status==="finished")return false;
        if(!plan.noticeKnown){
            plan.noticeKnown=true;
            setup.Tasks.upsert(C.task(plan));
            setup.EventLedger.emit({id:`${plan.id}:noticeRead`,source:"public040",family:"publicGathering",
                type:"gatheringNoticeLearned",knownTo:["player"],locationId:plan.locationId,
                truth:{kind:plan.type,day:plan.day,hour:plan.hour,source:String(how||"unknown")}});
        }
        return true;
    };
    C.onGazetteDisplayed = function(entries) {
        if(typeof document==="undefined" || !document.querySelector(".rumour-gazette-list"))return;
        for(const entry of entries||[]){
            const plan=C.noticeFact(entry.id);
            if(plan)C.discover(plan,"gazette");
            const recap=C.recapFact(entry.id);
            if(recap && recap.status==="finished")setup.EventLedger.reveal(`${recap.id}:ended`,"player");
        }
    };
    C.onRumourDisplayed = function(result) {
        if(typeof document==="undefined" || !document.querySelector(".rumour-listen-lead"))return;
        const plan=result&&result.candidate&&C.noticeFact(result.candidate.id);
        if(plan)C.discover(plan,"street");
    };
    C.includeGazette = function(selected,candidates) {
        const p=C.active();
        if(!p||p.type==="humSilence"||p.status==="finished"||p.status==="cancelled")return selected;
        const factId=`public040:notice:${p.id}`;
        const notice=candidates.find(f=>f.id===factId);
        if(!notice || selected.some(f=>f.id===factId))return selected;
        // Guarantee one real scheduled public notice, never overwrite the Gazette
        // with a synthetic announcement. The other 2–4 articles still compete.
        const kept=selected.slice(0,Math.max(0,selected.length-1));
        kept.push(notice);return kept;
    };
    C.getReady = function(context) {
        const p=C.active();
        if(!p || !C.eligibility(p))return null;
        if(p.seenOnSite)return null;
        if(p.type==="humSilence")return p;
        if(Number(context&&context.locationId)!==Number(p.locationId))return null;
        if(C.people(p.locationId).length<2)return null;
        return p;
    };
    C.skill = id => Math.max(0,Number(setup.CharacterCreation.effectiveSkillValue(id))||0);
    C.roll = (plan,choice) => C.rand(`${plan.id}:player:${choice}`);
    C.open = function(instance) {
        const p=C.planById(instance.planId);
        if(!p || !C.getReady(instance.context||{}) || p.id!==instance.planId) {
            return setup.ContextEvents.showResult(instance,{title:setup.t("public040.departed.title"),
                text:setup.t("public040.departed.text"),outcome:"missed",tone:"neutral",chronicle:false});
        }
        const cast=C.people(Number(p.locationId)||Number(setup.WorldState.locationId()));
        const order=cast.slice().sort((a,b)=>C.rand(`${p.id}:scene:${a.id}`)-C.rand(`${p.id}:scene:${b.id}`));
        const pref=Array.isArray(p.actorIds)?p.actorIds.map(id=>cast.find(x=>x.id===id)).filter(Boolean):[];
        const people=[...pref,...order.filter(x=>!pref.some(y=>y.id===x.id))].slice(0,4);
        instance.actorIds=people.map(person=>person.id);
        const names=people.slice(0,2).map(person=>setup.World.encounterName(person));
        const values={a:names[0]||"",b:names[1]||"",count:cast.length,place:setup.World.locationName(p.locationId||setup.WorldState.locationId()),
            humCult:setup.t("assembly.humListeners.name"),ashCult:setup.t("assembly.ashWitnesses.name")};
        setup.ContextEvents.openScene(setup.t(`public040.${p.type}.title`),content=>{
            setup.ContextEvents.paragraph(content,setup.t(`public040.${p.type}.scene`,values),"context-event-lead");
            if(people.length>=2 && p.stances && p.stances[people[0].id] && p.stances[people[1].id]
                && p.stances[people[0].id]!==p.stances[people[1].id])
                setup.ContextEvents.paragraph(content,setup.t("public040.reactions.mixed",values));
            const actions=document.createElement("div");actions.className="central-action-list context-event-actions";
            for(const action of ["watch","join","oppose","leave"]){
                setup.ContextEvents.addButton(actions,setup.t(action==="watch"||action==="leave"?`public040.choice.${action}`:`public040.${p.type}.choice.${action}`),()=>C.resolve(instance,action));
            }
            content.appendChild(actions);
        },"public-community-040");
        p.seenOnSite=true;
        p.seenByPlayer=true;
        // The presence and visible first scene, not the Gazette, authorizes
        // knowing about the actual gathering; no secret vote/omen is known.
        setup.EventLedger.emit({id:`${p.id}:playerPresent`,source:"public040",family:"publicGathering",
            type:"gatheringSeen",actorIds:instance.actorIds,knownTo:["player"],locationId:p.locationId||Number(setup.WorldState.locationId()),
            truth:{kind:p.type,day:p.day,hour:p.hour,observed:true}});
    };
    C.resolve = function(instance,choice) {
        const p=C.planById(instance.planId);
        if(!p || p.status!=="happening" || p.outcome || !p.seenOnSite)return false;
        const spec=C.spec(p.type);
        const skill=C.skill(choice==="oppose"?spec.second:spec.skill);
        const target=choice==="watch"||choice==="leave"?"":choice==="join"?spec.skill:spec.second;
        const success=choice==="watch"||choice==="leave"?null:
            C.roll(p,choice)<Math.min(.88,.20+skill*.13);
        const outcome=choice==="leave"?"left":choice==="watch"?"witnessed":
            `${choice}_${success?"success":"failure"}`;
        p.outcome=outcome;
        p.choice=choice;
        if(success!==null){
            const cast=instance.actorIds.map(id=>setup.NPC.personById(id)).filter(Boolean);
            // A politically divisive event never gives uniform applause.
            const source=cast[0],critic=cast[1];
            // Join backs the first stance; objecting backs the opposite one.
            // The player's reputation is local to the two real onlookers.
            const favoursFirst=choice==="join";
            if(source)setup.SocialActions.changeRelation(source,favoursFirst
                ?(success?{familiarity:3,respect:2}:{familiarity:2})
                :{familiarity:2,trust:-1});
            if(critic)setup.SocialActions.changeRelation(critic,!favoursFirst
                ?(success?{familiarity:3,respect:2}:{familiarity:2})
                :{familiarity:2,resentment:2});
        }
        if(p.noticeKnown)setup.Tasks.complete(C.taskId(p));
        setup.GameTime.advance(choice==="leave"?0:30,{source:"smallAction",suppressEvents:true});
        return setup.ContextEvents.showResult(instance,{
            title:setup.t(`public040.${p.type}.title`),
            text:setup.t(`public040.${p.type}.result.${outcome}`,{skill:target?setup.t(`skill.${target}.name`):""}),
            outcome, tone:success===false?"bad":success===true?"good":"neutral",
            details:{publicPlanId:p.id,publicChoice:choice,skill:target,skillSuccess:success}
        });
    };
    setup.ContextEvents.register({id:"community_public_gathering_040",family:"community_gathering",
        difficultyTone:"neutral",repeatPolicy:"repeatable",weight:1,
        trigger:{locationIds:Object.keys(setup.World.locations).map(Number),sources:["travel","wait","time","ambient","smallAction"]},
        isEligible:c=>Boolean(C.getReady(c)),forceTrigger:c=>Boolean(C.getReady(c)),
        createInstance:c=>{const p=C.getReady(c);return p?{instanceId:`${p.id}:scene`,planId:p.id,actorIds:p.actorIds.slice()}:null;},
        open:i=>C.open(i)
    });
    if(setup.WorldTimeHooks)setup.WorldTimeHooks.register("communityPublic040",()=>C.tick(),3);
    // These two public interfaces already own actual screen rendering.
    // No knowledge is added by a preview, a daily clock or a Gazette candidate.
})();
