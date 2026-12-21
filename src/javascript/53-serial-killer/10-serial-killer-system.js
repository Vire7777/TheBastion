"use strict";

/* SOUPIR: The Bastion — cross-district serial killer arc. */
setup.SerialKiller = setup.SerialKiller || {};
const SK = setup.SerialKiller;
SK.THREAD_ID = "serial_killer";
SK.BODY_COUNT = 13;
SK.BODIES = Object.freeze({
    barracks:      { eventId:"serial_barracks_body",      locationId:1,  clueId:"braided_wick_cord" },
    expedition:    { eventId:"serial_expedition_body",    locationId:2,  clueId:"cedar_resin_ash" },
    infirmary:     { eventId:"serial_infirmary_body",     locationId:3,  clueId:"ceremonial_burn" },
    central:       { eventId:"serial_central_body",       locationId:4,  clueId:"water_destroyed_after_death" },
    insectArena:   { eventId:"serial_insect_arena_body",  locationId:5,  clueId:"red_prayer_wax" },
    mycelium:      { eventId:"serial_mycelium_body",      locationId:6,  clueId:"press_diversion_target" },
    warehouses:    { eventId:"serial_warehouse_body",     locationId:7,  clueId:"flamekeeper_knot" },
    workshops:     { eventId:"serial_workshop_body",      locationId:8,  clueId:"black_prayer_bead" },
    restaurant:    { eventId:"serial_restaurant_body",    locationId:9,  clueId:"salt_under_tongue" },
    lower:         { eventId:"serial_lower_body",         locationId:10, clueId:"empty_vial_on_chest" },
    council:       { eventId:"serial_council_body",       locationId:11, clueId:"annotated_confiscation_list" },
    assembly:      { eventId:"serial_assembly_body",      locationId:12, clueId:"missing_sermon_window" },
    upper:         { eventId:"serial_upper_body",         locationId:13, clueId:"torn_repaired_robe" }
});
SK.BODY_KEYS = Object.freeze(Object.keys(SK.BODIES));
SK.TASK_ID = "investigateSerialKiller";
// Never initialise a hidden murderer merely to display the player's notebook.
SK.knownCase = function () {
    const t = setup.ContextEvents?.thread?.(SK.THREAD_ID);
    return t && Array.isArray(t.clues) && t.clues.length ? t : null;
};
SK.syncInvestigationTask = function () {
    const t = SK.knownCase();
    if (!t || !setup.Tasks) return null;
    const first = t.clues[0] || {}, clock = setup.WorldState.clock();
    const previous = setup.WorldState.tasks().find(task => task && task.id === SK.TASK_ID);
    if (!previous || previous.status === "active") {
        setup.Tasks.upsert({
            id:SK.TASK_ID, type:"investigation", titleKey:"serial.task.title",
            descriptionKey:"serial.task.description", progressKey:"serial.task.progress",
            progressValues:{count:t.clues.length,total:SK.BODY_COUNT},
            locationId:0, status:"active", deadline:null,
            received:previous?.received || {day:Number(first.day)||clock.day,
                hour:Number(first.day)===clock.day?clock.hour:0,
                minute:Number(first.day)===clock.day?clock.minute:0}
        });
    }
    if (t.identified) setup.Tasks.complete(SK.TASK_ID);
    else if (t.status === "closed") setup.Tasks.fail(SK.TASK_ID,"caseUnresolved");
    return setup.WorldState.tasks().find(task => task && task.id === SK.TASK_ID) || null;
};

SK.person = function(id){ return setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null; };
SK.personName = function(person){
    if (!person) return setup.t("serial.case.unknown");
    return `${person.firstName || ""} ${person.lastName || ""}`.trim() || setup.t("serial.case.unknown");
};
SK.actions = function(content){ const node=document.createElement("div"); node.className="central-action-list context-event-actions"; content.appendChild(node); return node; };
SK.skill = function(id){ return setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function" ? Number(setup.CharacterCreation.effectiveSkillValue(id))||0 : 0; };
SK.presentAdults = function(locationId){
    return setup.NPC && typeof setup.NPC.presentAt === "function"
        ? setup.NPC.presentAt(locationId).filter(p=>p&&p.alive!==false&&Number(p.age)>=18)
        : [];
};

SK.ensureKiller = function(thread){
    const t=thread || SK.ensure();
    let killer = SK.person(t.killerNpcId);
    // Once cast, the killer remains the same person, even after death.
    // Never replace the culprit silently with another priest.
    if (t.killerNpcId) return killer || null;
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return null;
    const population = setup.NPC.ensurePopulation();
    if (setup.Drugs && typeof setup.Drugs.ensureNPCProfiles === "function") setup.Drugs.ensureNPCProfiles();
    const clergy = population.filter(p=>p&&p.alive!==false&&Number(p.age)>=18&&["priest","preacher"].includes(p.occupation));
    if (!clergy.length) return null;
    const score = person => {
        const profile = setup.Drugs && typeof setup.Drugs.ensureNPCProfile === "function" ? setup.Drugs.ensureNPCProfile(person) : person.drugProfile;
        const traits = Array.isArray(person.traits) ? person.traits : [];
        let value = 0;
        if (person.cultAffiliation === "lastFlame") value += 20;
        if (profile && profile.stance === "opposed") value += 15;
        if (traits.includes("disciplined")) value += 4;
        if (traits.includes("secretive")) value += 4;
        if (traits.includes("stubborn")) value += 3;
        if (traits.includes("cruel")) value += 2;
        value += setup.Utils.stringHash(`${person.id}:serial-killer`) % 3;
        return value;
    };
    killer = clergy.slice().sort((a,b)=>score(b)-score(a))[0];
    if (!killer) return null;
    killer.cultAffiliation = "lastFlame";
    if (setup.Drugs && typeof setup.Drugs.ensureNPCProfile === "function") {
        const profile = setup.Drugs.ensureNPCProfile(killer);
        if (profile) {
            profile.stance = "opposed";
            profile.use = "none";
            profile.dependence = 0;
            profile.hypocrisy = false;
            profile.supplyNetworks = Array.isArray(profile.supplyNetworks) ? profile.supplyNetworks.filter(id=>id!=="ritualCircle") : [];
        }
    }
    killer.serialKillerRole = true;
    /* Keep the ritual drug route alive if the selected killer previously carried it. */
    if (setup.Drugs && typeof setup.Drugs.ensureNPCProfile === "function") {
        const otherRitual = population.some(person => person && person.id !== killer.id && person.drugProfile && (person.drugProfile.stance === "ritual" || (Array.isArray(person.drugProfile.supplyNetworks) && person.drugProfile.supplyNetworks.includes("ritualCircle"))));
        if (!otherRitual) {
            const replacement = clergy.find(person => person.id !== killer.id);
            if (replacement) {
                const rp = setup.Drugs.ensureNPCProfile(replacement);
                rp.stance = "ritual"; if (rp.use === "none") rp.use = "ritual";
                if (!Array.isArray(rp.supplyNetworks)) rp.supplyNetworks=[]; if (!rp.supplyNetworks.includes("ritualCircle")) rp.supplyNetworks.push("ritualCircle");
            }
        }
    }
    t.killerNpcId = killer.id;
    return killer;
};

/* The culprit is permanent: if a living-world event kills that same PNJ,
 * the murder series ends instead of silently recasting a fresh priest. The
 * case retains all clues, but a player who did not establish the culprit's
 * identity is NOT told the name merely because the murderer died. */
SK.closeAfterKillerDeath = function (thread, person) {
    const t=thread;
    if (!t || !["active", "identified"].includes(t.status) || !t.killerNpcId || !person
        || String(t.killerNpcId) !== String(person.id) || person.alive !== false) return false;
    t.status = "closed";
    t.outcome = person.disappearance ? "killerTaken" : "killerDead";
    t.closedAt = setup.WorldState.clock();
    t.killerDeathDay = person.death && Number.isFinite(Number(person.death.day))
        ? Number(person.death.day) : setup.WorldState.currentDay();
    t.deductionReady = false;
    SK.syncInvestigationTask();
    return true;
};
SK.onNPCDeath = function (person) {
    /* Do not start a murderer thread just because an arbitrary NPC dies. */
    if (!person || !setup.ContextEvents || typeof setup.ContextEvents.thread !== "function") return false;
    return SK.closeAfterKillerDeath(setup.ContextEvents.thread(SK.THREAD_ID),person);
};

SK.ensure = function(){
    let t = setup.ContextEvents.thread(SK.THREAD_ID);
    if (!t) t = setup.ContextEvents.startThread(SK.THREAD_ID,{stage:1,status:"active",clues:[],bodies:0,bodyIds:[],killerNpcId:null,nextMurderDay:1,lastBodyDay:0,identified:false,deductionReady:false});
    t.clues = Array.isArray(t.clues) ? t.clues : [];
    t.bodyIds = Array.isArray(t.bodyIds) ? t.bodyIds : [];
    /* v0.1.130 compatibility: the first corpse used the body id itself as a clue. */
    if (t.clues.some(c=>c&&c.id==="barracks_buried_body") && !t.bodyIds.includes("barracks")) {
        t.bodyIds.push("barracks");
        const old=t.clues.find(c=>c&&c.id==="barracks_buried_body");
        old.id="braided_wick_cord"; old.bodyId="barracks"; old.locationId=1;
    }
    t.bodies = Math.max(Number(t.bodies)||0,t.bodyIds.length,t.clues.length);
    t.lastBodyDay = Math.max(0,Number(t.lastBodyDay)||0);
    if (!Number.isFinite(Number(t.nextMurderDay)) || Number(t.nextMurderDay)<1) t.nextMurderDay = t.bodies ? Math.max(Number(setup.WorldState.currentDay())||1,t.lastBodyDay+2) : 1;
    t.identified = Boolean(t.identified);
    if (!t.killerNpcId) SK.ensureKiller(t);
    /* Repair old v3 sessions where the death preceded this closure hook. */
    if (t.killerNpcId) {
        const killer=SK.person(t.killerNpcId);
        if (t.status === "closed" && t.outcome === "killerDead" && killer?.disappearance)
            t.outcome = "killerTaken";
        SK.closeAfterKillerDeath(t,killer);
    }
    t.deductionReady = t.status === "active" && !t.identified && t.clues.length >= SK.BODY_COUNT;
    return t;
};
SK.hasBody = id => SK.ensure().bodyIds.includes(String(id));
SK.hasClue = id => SK.ensure().clues.some(c=>c&&c.id===id);
SK.clueCount = () => SK.ensure().clues.length;
SK.canBodyAppear = function(bodyId){
    const id=String(bodyId||""); const def=SK.BODIES[id]; if(!def)return false;
    const t=SK.ensure();
    if (t.status !== "active" || t.identified || SK.hasBody(id)) return false;
    const killer = SK.ensureKiller(t);
    if (!killer || killer.alive === false) return false;
    const day=Math.max(1,Number(setup.WorldState.currentDay())||1);
    return day >= Math.max(1,Number(t.nextMurderDay)||1);
};
SK.recordBody = function(bodyId){
    const id=String(bodyId||""); const def=SK.BODIES[id]; if(!def)return SK.ensure();
    const t=SK.ensure();
    if (t.status !== "active" || t.bodyIds.includes(id)) return t;
    const day=Math.max(1,Number(setup.WorldState.currentDay())||1);
    t.bodyIds.push(id);
    t.clues.push({id:def.clueId,bodyId:id,locationId:def.locationId,day});
    t.bodies=t.bodyIds.length; t.lastBodyDay=day;
    t.nextMurderDay=day+setup.RNG.int(2,4,`serial-next-${id}-${t.bodies}`);
    t.stage=Math.max(1,t.bodies);
    t.deductionReady=t.clues.length>=SK.BODY_COUNT;
    SK.syncInvestigationTask();
    return t;
};
SK.markContextUnique=function(eventId){ const s=setup.ContextEvents.ensure(); s.completedUnique[String(eventId)]=true; };
SK.finish=function(instance,bodyId,outcome,tone,values){
    const body=SK.BODIES[bodyId];
    setup.ContextEvents.showResult(instance,{title:setup.t(`serial.${bodyId}.result.title`),text:setup.t(`serial.${bodyId}.result.${outcome}`,values||{}),outcome,tone:tone||"neutral",details:{bodyId,clueId:body&&body.clueId},effects:body&&body.clueId?[setup.t("fx040.clue")]:[]});
};
SK.recordOnOpen=function(bodyId){ const t=SK.recordBody(bodyId); return {thread:t,killer:SK.ensureKiller(t)}; };
SK.clueSummary=function(clue){ return clue ? setup.t(`serial.clue.${clue.id}`) : ""; };
SK.isVenueClosed=function(venue){ const day=Number(setup.WorldState.currentDay())||1; return Number(setup.ContextEvents.fact(`serial.closed.${venue}`,0))===day; };
SK.closeVenueToday=function(venue){ const day=Number(setup.WorldState.currentDay())||1; setup.ContextEvents.setFact(`serial.closed.${venue}`,day); return day; };

SK.cancelExpeditionsToday=function(){
    if(!setup.ExpeditionYard||typeof setup.ExpeditionYard.ensure!=="function")return 0;
    const state=setup.ExpeditionYard.ensure({skipRelics:true}); const day=Number(setup.WorldState.currentDay())||1; let count=0;
    const entries=state&&state.expeditionCalendar&&Array.isArray(state.expeditionCalendar.expeditions)?state.expeditionCalendar.expeditions:[];
    entries.forEach(entry=>{
        if(entry&&entry.status==="scheduled"&&Number(entry.day)===day){entry.status="cancelled";entry.playerEnrolled=false;entry.playerCheckedIn=false;entry.playerJoined=false;entry.cancellationReason="serialKillerBody";count+=1;}
    });
    SK.closeVenueToday("expeditionYard");
    return count;
};

SK.resolveSkillText=function(skills,difficulty,salt){
    const score=skills.reduce((sum,id)=>sum+SK.skill(id),0)+setup.RNG.int(1,8,salt);
    return score>=difficulty;
};

/* v0.4.0: looking and asking are questions. Their answers stay in the scene,
 * and the player decides when to walk away. Walking away after asking
 * reads differently from turning your back at once. */
SK.closingChoice=function(instance,actions,bodyId,values){
    const CE=setup.ContextEvents; const asked=Array.isArray(instance.asked)&&instance.asked.length>0;
    CE.addButton(actions,setup.t(`serial.${bodyId}.choice.${asked?"done":"leave"}`,values||{}),()=>SK.finish(instance,bodyId,asked?"done":"leave","neutral",values||{}));
};
SK.openStandard=function(instance,bodyId,options){
    const opts=options||{}; const CE=setup.ContextEvents; SK.recordOnOpen(bodyId);
    CE.openScene(setup.t(`serial.${bodyId}.title`),content=>{
        CE.paragraph(content,setup.t(`serial.${bodyId}.lead`,opts.values||{}));
        if(opts.extraLead) CE.paragraph(content,setup.t(opts.extraLead,opts.values||{}));
        CE.answers(content,instance);
        const actions=SK.actions(content);
        if(!CE.asked(instance,"inspect")) CE.addButton(actions,setup.t(`serial.${bodyId}.choice.inspect`),()=>{
            const success=!opts.inspectSkills||SK.resolveSkillText(opts.inspectSkills,opts.inspectDifficulty||8,`serial-${bodyId}-inspect`);
            CE.ask(instance,"inspect",`serial.${bodyId}.answer.${success?"inspect":"inspect_unclear"}`,opts.values||{},{success});
        },{className:"is-discussion"});
        if(opts.secondChoiceKey&&!CE.asked(instance,opts.secondChoiceKey)){
            CE.addButton(actions,setup.t(`serial.${bodyId}.choice.${opts.secondChoiceKey}`),()=>CE.ask(instance,opts.secondChoiceKey,`serial.${bodyId}.answer.${opts.secondOutcome||opts.secondChoiceKey}`,opts.values||{}),{className:"is-discussion"});
        }
        SK.closingChoice(instance,actions,bodyId,opts.values);
    },`serial-${bodyId}-modal`);
};

SK.openExpedition=function(instance){
    const CE=setup.ContextEvents;
    if(instance.cancelled===undefined) instance.cancelled=SK.cancelExpeditionsToday();
    const cancelled=instance.cancelled; SK.recordOnOpen("expedition");
    CE.openScene(setup.t("serial.expedition.title"),content=>{
        CE.paragraph(content,setup.t("serial.expedition.lead",{cancelled}));
        CE.paragraph(content,setup.t("serial.expedition.rumours"));
        CE.answers(content,instance);
        const actions=SK.actions(content);
        if(!CE.asked(instance,"inspect")) CE.addButton(actions,setup.t("serial.expedition.choice.inspect"),()=>CE.ask(instance,"inspect","serial.expedition.answer.inspect",{cancelled}),{className:"is-discussion"});
        if(!CE.asked(instance,"listen")) CE.addButton(actions,setup.t("serial.expedition.choice.listen"),()=>CE.ask(instance,"listen","serial.expedition.answer.listen",{cancelled}),{className:"is-discussion"});
        SK.closingChoice(instance,actions,"expedition",{cancelled});
    },"serial-expedition-modal");
};

SK.openWarehouse=function(instance){
    const CE=setup.ContextEvents; SK.recordOnOpen("warehouses");
    if(!instance.witnessName){ const witness=SK.presentAdults(7)[0]; instance.witnessName=SK.personName(witness); if(witness) instance.actorIds=[witness.id]; }
    const name=instance.witnessName;
    if(instance.revealed){
        CE.openScene(setup.t("serial.warehouses.reveal.title"),c=>{
            CE.paragraph(c,setup.t(`serial.warehouses.reveal.${instance.revealed}`,CE.withGenders(instance,{name})));
            CE.answers(c,instance); const aa=SK.actions(c);
            if(!CE.asked(instance,"inspect")) CE.addButton(aa,setup.t("serial.warehouses.choice.inspect"),()=>CE.ask(instance,"inspect","serial.warehouses.answer.inspect",{name}),{className:"is-discussion"});
            SK.closingChoice(instance,aa,"warehouses",{name});
        },"serial-warehouse-reveal-modal");
        return;
    }
    CE.openScene(setup.t("serial.warehouses.title"),content=>{
        CE.paragraph(content,setup.t("serial.warehouses.lead",CE.withGenders(instance,{name})));
        const actions=SK.actions(content);
        CE.addButton(actions,setup.t("serial.warehouses.choice.open"),()=>{instance.revealed="player";SK.openWarehouse(instance);});
        CE.addButton(actions,setup.t("serial.warehouses.choice.refuse", { name }),()=>{instance.revealed="npc";SK.openWarehouse(instance);});
    },"serial-warehouse-modal");
};

SK.openLower=function(instance){
    const CE=setup.ContextEvents; SK.recordOnOpen("lower");
    CE.openScene(setup.t("serial.lower.title"),content=>{
        CE.paragraph(content,setup.t("serial.lower.lead")); CE.answers(content,instance); const actions=SK.actions(content);
        CE.addButton(actions,setup.t("serial.lower.choice.buy"),()=>{
            if(setup.Economy.tokens()<1)return;
            setup.Economy.pay(1);
            SK.finish(instance,"lower","buy","good",{});
        },{disabled:setup.Economy.tokens()<1});
        if(!CE.asked(instance,"listen")) CE.addButton(actions,setup.t("serial.lower.choice.listen"),()=>CE.ask(instance,"listen","serial.lower.answer.headline",{}),{className:"is-discussion"});
        else CE.addButton(actions,setup.t("serial.lower.choice.leave"),()=>SK.finish(instance,"lower","leave","neutral",{}));
    },"serial-lower-modal");
};

SK.openUpper=function(instance){ SK.openStandard(instance,"upper",{inspectSkills:["observation","appraisal","reasoning"],inspectDifficulty:8,secondChoiceKey:"listen",secondOutcome:"listen"}); };
SK.openInfirmary=function(instance){ SK.openStandard(instance,"infirmary",{inspectSkills:["medicine","pharmacology"],inspectDifficulty:8,secondChoiceKey:"ask",secondOutcome:"ask"}); };
SK.openCentral=function(instance){ SK.openStandard(instance,"central",{inspectSkills:["streetwise","observation","reasoning"],inspectDifficulty:8,secondChoiceKey:"listen",secondOutcome:"listen"}); };
SK.openMycelium=function(instance){ SK.openStandard(instance,"mycelium",{inspectSkills:["mycology","streetwise"],inspectDifficulty:8,secondChoiceKey:"ask",secondOutcome:"ask"}); };
SK.openWorkshops=function(instance){ SK.openStandard(instance,"workshops",{inspectSkills:["mechanics","metalworking","appraisal"],inspectDifficulty:9,secondChoiceKey:"ask",secondOutcome:"ask"}); };
SK.openRestaurant=function(instance){ SK.openStandard(instance,"restaurant",{inspectSkills:["medicine","preservation","streetwise"],inspectDifficulty:8,secondChoiceKey:"ask",secondOutcome:"ask"}); };
SK.openCouncil=function(instance){ SK.openStandard(instance,"council",{inspectSkills:["observation","appraisal","reasoning","oratory"],inspectDifficulty:8,secondChoiceKey:"read",secondOutcome:"read"}); };
SK.openAssembly=function(instance){ SK.openStandard(instance,"assembly",{inspectSkills:["observation","reasoning","streetwise","oratory"],inspectDifficulty:8,secondChoiceKey:"ask",secondOutcome:"ask"}); };

SK.openInsectArenaDirect=function(){
    if(!SK.canBodyAppear("insectArena"))return false;
    SK.recordOnOpen("insectArena"); SK.closeVenueToday("insectPit"); SK.markContextUnique(SK.BODIES.insectArena.eventId);
    if(typeof setTimeout!=="function")return true;
    setTimeout(()=>{
        if(setup.ContextEvents.hasBlockingModal())return;
        setup.ContextEvents.openScene(setup.t("serial.insectArena.title"),content=>{
            setup.ContextEvents.paragraph(content,setup.t("serial.insectArena.lead"));
            setup.ContextEvents.paragraph(content,setup.t("serial.insectArena.rumours"));
            const actions=SK.actions(content);
            setup.ContextEvents.addButton(actions,setup.t("serial.insectArena.choice.inspect"),()=>{setup.GameModal.close({silent:true});setup.Navigation.refresh("BastionInsectFightPit");});
            setup.ContextEvents.addButton(actions,setup.t("serial.insectArena.choice.listen"),()=>{setup.GameModal.close({silent:true});setup.Navigation.refresh("BastionInsectFightPit");});
        },"serial-insect-arena-modal");
    },0);
    return true;
};

SK.canDeduce=function(){ const t=SK.ensure(); return t.status === "active"
    && t.clues.length>=SK.BODY_COUNT&&!t.identified
    && Boolean(SK.person(t.killerNpcId)); };
SK.deduce=function(){
    const t=SK.ensure(); if(!SK.canDeduce())return false;
    const killer=SK.ensureKiller(t); if(!killer)return false;
    t.identified=true; t.status="identified"; t.deductionReady=false; t.identifiedDay=setup.WorldState.currentDay();
    SK.syncInvestigationTask();
    if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("serialKiller");
    setup.GameModal.open(setup.t("serial.deduction.title"),content=>{
        setup.ContextEvents.paragraph(content,setup.t("serial.deduction.p1"));
        setup.ContextEvents.paragraph(content,setup.t("serial.deduction.p2"));
        setup.ContextEvents.paragraph(content,setup.t("serial.deduction.p3",{name:SK.personName(killer)}));
        const actions=SK.actions(content);
        setup.ContextEvents.addButton(actions,setup.t("serial.deduction.close"),()=>{setup.GameModal.close({silent:true});setup.GameModal.openChronicle("clues");},{className:"is-highlighted"});
    },"serial-deduction-modal",null,{locked:true});
    return true;
};
// The dossier belongs to the player's Chronicle, never permanently to a district.
SK.renderCasePanel=function(container){
    if (typeof document==="undefined" || !container || !SK.knownCase()) return;
    const t=SK.ensure();
    const header=document.createElement("section"); header.className="chronicle-case-summary";
    const title=document.createElement("h3"); title.textContent=setup.t("serial.case.title");
    const description=document.createElement("p"); description.textContent=setup.t("serial.case.description");
    const count=document.createElement("p"); count.className="chronicle-case-count";
    count.textContent=setup.t("serial.case.count",{count:t.clues.length,total:SK.BODY_COUNT});
    header.append(title,description,count); container.appendChild(header);
    const list=document.createElement("div"); list.className="chronicle-list serial-clue-list";
    t.clues.forEach((clue,index)=>{
        const card=document.createElement("article"); card.className="chronicle-entry serial-clue-entry";
        const meta=document.createElement("div"); meta.className="chronicle-date";
        const where=setup.World.locations[clue.locationId]?setup.World.locationName(clue.locationId):"";
        meta.textContent=`${setup.GameCalendar.formatDate(Number(clue.day)||1)}${where?` · ${where}`:""}`;
        const title=document.createElement("h3"); title.textContent=setup.t("serial.case.clueTitle",{number:index+1});
        const text=document.createElement("p"); text.textContent=SK.clueSummary(clue);
        card.append(meta,title,text); list.appendChild(card);
    });
    container.appendChild(list);
    if(t.identified){const killer=SK.person(t.killerNpcId);const p=document.createElement("p");p.className="district-result central-result";p.textContent=setup.t("serial.case.identified",{name:SK.personName(killer)});container.appendChild(p);}
    if(t.status === "closed" && ["killerDead","killerTaken"].includes(t.outcome)) {
        const p=document.createElement("p"); p.className="district-result central-result";
        p.textContent=setup.t(t.outcome==="killerTaken" ? (t.identified ? "serial.case.closedTakenIdentified" : "serial.case.closedTakenUnknown")
            : t.identified ? "serial.case.closedIdentified" : "serial.case.closedUnknown");
        container.appendChild(p);
    } else if(!t.identified && SK.canDeduce()) setup.DistrictUI.addButton(container,setup.t("serial.case.deduce"),SK.deduce,{className:"is-dangerous"});
};

/* Register the twelve ordinary contextual discoveries. The insect arena is
   discovered on entering the pit because the venue itself must be closed that day. */
if(setup.ContextEvents&&typeof setup.ContextEvents.register==="function"){
    const register=(bodyId,open,weight,extra)=>{
        const def=SK.BODIES[bodyId];
        setup.ContextEvents.register(Object.assign({id:def.eventId,family:"serial_killer_body",repeatPolicy:"once",difficultyTone:"bad",weight:weight||12,trigger:{locationIds:[def.locationId],sources:["travel","time","ambient","smallAction"]},isEligible(){return SK.canBodyAppear(bodyId);},createInstance(){return {bodyId};},open},extra||{}));
    };
    register("expedition",SK.openExpedition,14);
    register("infirmary",SK.openInfirmary,12);
    register("central",SK.openCentral,12);
    register("mycelium",SK.openMycelium,12);
    register("warehouses",SK.openWarehouse,14);
    register("workshops",SK.openWorkshops,12);
    register("restaurant",SK.openRestaurant,12);
    register("lower",SK.openLower,13);
    register("council",SK.openCouncil,12);
    register("assembly",SK.openAssembly,12);
    register("upper",SK.openUpper,13);
}
