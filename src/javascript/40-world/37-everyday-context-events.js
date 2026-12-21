"use strict";

/* Small stories that may happen once in any district. */
setup.EverydayEvents = setup.EverydayEvents || {};
const EE=setup.EverydayEvents;
EE.ALL=Object.freeze([1,2,3,4,5,6,7,8,9,10,11,12,13]);
EE.people=function(locationId){return setup.NPC&&setup.NPC.presentAt?setup.NPC.presentAt(locationId).filter(p=>p&&p.alive&&Number(p.age)>=18):[];};
EE.choose=function(people,tag,count=1){
    const day=setup.WorldState.currentDay(),seed=setup.RNG.ensure().seed;
    return people.slice().sort((a,b)=>setup.RNG.unitFrom(`${seed}:everyday059:${tag}:${day}:${a.id}`)
        -setup.RNG.unitFrom(`${seed}:everyday059:${tag}:${day}:${b.id}`)||a.id.localeCompare(b.id)).slice(0,count);
};
EE.person=id=>setup.NPC&&setup.NPC.personById?setup.NPC.personById(id):null;
EE.name=p=>p?(setup.World&&typeof setup.World.encounterName==="function"?setup.World.encounterName(p):setup.FightMinigame.personName(p)):"?";
EE.skill=id=>setup.CharacterCreation.effectiveSkillValue(id);
EE.actions=function(c){const d=document.createElement("div");d.className="central-action-list context-event-actions";c.appendChild(d);return d;};
EE.rel=function(p,c){if(p&&setup.Reputation.individual)setup.Reputation.individual.change(p,c);};
EE.finish=function(i,key,outcome,tone,values,details){values=setup.ContextEvents.withGenders(i,values);setup.ContextEvents.showResult(i,{title:setup.t(`${key}.result.title`),text:setup.t(`${key}.result.${outcome}`,values||{}),outcome,tone:tone||"neutral",details:details||{}});};
EE.startFight=function(i,opponents,key,winnings){const list=opponents.filter(Boolean);setup.ContextEvents.setResolving(true);setup.FightMinigame.start({opponents:list,opponent:list[0],context:key,stakes:"brawl",maxExchanges:list.length>1?8:6,openingDisadvantage:list.length>=3,onFinish:r=>{setup.ContextEvents.setResolving(false);EE.finish(i,key,`fight_${r.outcome}`,r.outcome==="loss"?"bad":"neutral",{count:list.length,winnings:winnings||0});}});};
EE.hostileGamblers=function(people){return people.filter((p,index)=>{if(index===0)return true;const rel=p.playerRelation||{};const shield=(Number(rel.affinity)||0)+(Number(rel.trust)||0)+(Number(rel.respect)||0)*0.5;return setup.RNG.chance(setup.Utils.clamp(55-shield,5,90),`gambling-hostile-${p.id}`);});};
EE.openGambling=function(instance){const people=(instance.actorIds||[]).map(EE.person).filter(Boolean);setup.ContextEvents.openScene(setup.t("everyday.gambling.title"),content=>{setup.ContextEvents.paragraph(content,setup.t("everyday.gambling.lead",{count:people.length}));setup.ContextEvents.answers(content,instance);const a=EE.actions(content);if(!setup.ContextEvents.asked(instance,"watch"))setup.ContextEvents.addButton(a,setup.t("everyday.gambling.choice.watch"),()=>setup.ContextEvents.ask(instance,"watch","everyday.gambling.answer.watch",{}),{className:"is-discussion"});const play=cheat=>{if(setup.Economy.tokens()<2)return;setup.Economy.pay(2);const base=(Number(EE.skill("commerce"))||0)+(Number(EE.skill("commerce"))||0)+(cheat?(Number(EE.skill("deception"))||0):0)+(setup.ContextEvents.asked(instance,"watch")?2:0);const roll=base+setup.RNG.int(1,10,cheat?"gamble-cheat":"gamble-fair");if(roll<9)return EE.finish(instance,"everyday.gambling",cheat?"lose_cheat":"lose","bad",{}, {cheat});const winnings=setup.Utils.clamp(2+Math.floor((roll-8)/2)+(cheat?2:0),3,9);setup.Economy.setTokens(setup.Economy.tokens()+winnings);const accused=winnings>=5||cheat||setup.RNG.chance(25,"gambling-accuse");if(!accused)return EE.finish(instance,"everyday.gambling","win","good",{winnings});const hostiles=EE.hostileGamblers(people);setup.ContextEvents.openScene(setup.t("everyday.gambling.accused.title"),c=>{setup.ContextEvents.paragraph(c,setup.t("everyday.gambling.accused.lead",{winnings,count:hostiles.length}));const aa=EE.actions(c);setup.ContextEvents.addButton(aa,setup.t("everyday.gambling.choice.return"),()=>{setup.Economy.setTokens(Math.max(0,setup.Economy.tokens()-winnings));EE.finish(instance,"everyday.gambling","returned","neutral",{winnings});});setup.ContextEvents.addButton(aa,setup.t("everyday.gambling.choice.oratory"),()=>{const r=setup.InteractionResolution.resolveGroup(people,{action:"gamblingDefence",context:"social",difficulty:9,skills:["oratory","composure"],randomRange:7,threshold:0,slope:2,locationId:setup.WorldState.locationId()});if(r.success)EE.finish(instance,"everyday.gambling","speech","good",{winnings});else EE.startFight(instance,hostiles,"everyday.gambling",winnings);});setup.ContextEvents.addButton(aa,setup.t("everyday.gambling.choice.fight",{count:hostiles.length}),()=>EE.startFight(instance,hostiles,"everyday.gambling",winnings),{className:"is-danger"});},"everyday-gambling-accused-modal");};setup.ContextEvents.addButton(a,setup.t("everyday.gambling.choice.play"),()=>play(false),{disabled:setup.Economy.tokens()<2});setup.ContextEvents.addButton(a,setup.t("everyday.gambling.choice.cheat"),()=>play(true),{disabled:setup.Economy.tokens()<2});setup.ContextEvents.addButton(a,setup.t("everyday.gambling.choice.leave"),()=>EE.finish(instance,"everyday.gambling","leave","neutral"));},"everyday-gambling-modal");};
EE.openContest=function(instance){const p=EE.person(instance.actorIds&&instance.actorIds[0]);const v=instance.variant;const skill=({arm:"strength",hold:"endurance",throw:"agility",drink:"willpower",slap:"endurance"})[v];setup.ContextEvents.openScene(setup.t("everyday.contest.title"),content=>{setup.ContextEvents.paragraph(content,setup.t(`everyday.contest.lead.${v}`,{name:EE.name(p)}));const a=EE.actions(content);setup.ContextEvents.addButton(a,setup.t("everyday.contest.choice.join"),()=>{const score=(Number(EE.skill(skill))||0)*2+setup.RNG.int(1,10,"contest-roll");if(score>=10){setup.Economy.setTokens(setup.Economy.tokens()+2);EE.rel(p,{respect:2,familiarity:2});EE.finish(instance,"everyday.contest","win","good",{skill:setup.t(`skill.${skill}.name`)});}else{setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue()+5,0,100));setup.PlayerState.adjustStress(2);EE.finish(instance,"everyday.contest","lose","neutral",{skill:setup.t(`skill.${skill}.name`)});}});setup.ContextEvents.addButton(a,setup.t("everyday.contest.choice.leave"),()=>EE.finish(instance,"everyday.contest","leave","neutral"));},"everyday-contest-modal");};
EE.openDebt=function(instance){const aPerson=EE.person(instance.actorIds&&instance.actorIds[0]);const bPerson=EE.person(instance.actorIds&&instance.actorIds[1]);setup.ContextEvents.openScene(setup.t("everyday.debt.title"),content=>{setup.ContextEvents.paragraph(content,setup.t("everyday.debt.lead",{a:EE.name(aPerson),b:EE.name(bPerson)}));const a=EE.actions(content);setup.ContextEvents.addButton(a,setup.t("everyday.debt.choice.truth"),()=>{EE.rel(aPerson,{respect:1});EE.rel(bPerson,{respect:1});EE.finish(instance,"everyday.debt","truth","neutral",{a:EE.name(aPerson),b:EE.name(bPerson)});});setup.ContextEvents.addButton(a,setup.t("everyday.debt.choice.sideA", { a: EE.name(aPerson) }),()=>{const r=setup.InteractionResolution.resolve(bPerson,{action:"falseWitness",context:"social",difficulty:8,skills:["deception","streetwise"],randomRange:7,threshold:0,slope:2,locationId:setup.WorldState.locationId()});EE.rel(aPerson,{affinity:r.success?3:1,trust:r.success?1:-1});EE.rel(bPerson,{affinity:-3,resentment:3});EE.finish(instance,"everyday.debt",r.success?"side":"caught","bad",{name:EE.name(aPerson),a:EE.name(aPerson),b:EE.name(bPerson)});});setup.ContextEvents.addButton(a,setup.t("everyday.debt.choice.reconstruct"),()=>{const r=setup.InteractionResolution.resolveGroup([aPerson,bPerson],{action:"debtReconstruct",context:"commerce",difficulty:7,skills:["appraisal","commerce","reasoning"],randomRange:7,threshold:0,slope:2,locationId:setup.WorldState.locationId()});if(r.success){EE.rel(aPerson,{respect:2});EE.rel(bPerson,{respect:2});EE.finish(instance,"everyday.debt","reconstructed","good",{a:EE.name(aPerson),b:EE.name(bPerson)});}else EE.finish(instance,"everyday.debt","mess","neutral",{a:EE.name(aPerson),b:EE.name(bPerson)});});},"everyday-debt-modal");};
if(setup.ContextEvents&&setup.ContextEvents.register){
 const once=(id,family,weight,create,open)=>setup.ContextEvents.register({id,family,repeatPolicy:"once",difficultyTone:"neutral",weight,trigger:{locationIds:EE.ALL.slice(),sources:["travel","time","ambient","smallAction"]},isEligible(c){return EE.people(Number(c&&c.locationId)||setup.WorldState.locationId()).length>=2;},createInstance:create,open});
 once("everyday_clandestine_gambling","everyday_social",9,c=>{const p=EE.choose(EE.people(Number(c&&c.locationId)||setup.WorldState.locationId()),"gambling",setup.RNG.int(3,5,"gambling-count"));return p.length>=3?{actorIds:p.map(x=>x.id)}:null;},EE.openGambling);
 once("everyday_stupid_contest","everyday_social",9,c=>{const p=EE.choose(EE.people(Number(c&&c.locationId)||setup.WorldState.locationId()),"contest")[0];return p?{actorIds:[p.id],variant:["arm","hold","throw","drink","slap"][setup.RNG.int(0,4,"contest-variant")]}:null;},EE.openContest);
 once("everyday_debt_argument","everyday_social",9,c=>{const p=EE.choose(EE.people(Number(c&&c.locationId)||setup.WorldState.locationId()),"debt",2);return p.length===2?{actorIds:p.map(x=>x.id)}:null;},EE.openDebt);
}

/* -------------------------------------------------------------------------
 * this content pass — selected Bastion stories.
 * Twelve one-shot contextual events chosen for the current content pass.
 * ---------------------------------------------------------------------- */
setup.StoryEvents = setup.StoryEvents || {};
const SE = setup.StoryEvents;
SE.LOCATIONS = Object.freeze({ gate: 1, infirmary: 3, market: 4, mycelium: 6, warehouses: 7, forge: 8, restaurant: 9, lower: 10, assembly: 12 });
SE.person = id => setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null;
SE.name = person => person ? (setup.World && typeof setup.World.encounterName === "function" ? setup.World.encounterName(person) : setup.NPC.displayName(person)) : setup.t("ui.unknown");
SE.choose = function (people,tag,count=1) {
    const seed=setup.RNG.ensure().seed, day=setup.WorldState.currentDay();
    return people.slice().sort((a,b)=>setup.RNG.unitFrom(`${seed}:story059:${tag}:${day}:${a.id}`)
        -setup.RNG.unitFrom(`${seed}:story059:${tag}:${day}:${b.id}`)||a.id.localeCompare(b.id)).slice(0,count);
};
SE.adults = function (locationId, occupations) {
    if (!setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
    const allowed = Array.isArray(occupations) ? occupations : [];
    return setup.NPC.presentAt(Number(locationId)).filter(person => person && person.alive && !person.isMinor && Number(person.age) >= 18
        && (!allowed.length || allowed.includes(person.occupation)));
};
SE.actions = function (content) {
    const actions = document.createElement("div");
    actions.className = "central-action-list context-event-actions";
    content.appendChild(actions);
    return actions;
};
SE.rel = function (person, changes) {
    if (person && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(person, changes || {});
    }
};
SE.finish = function (instance, key, outcome, tone, values, details) {
    values = setup.ContextEvents.withGenders(instance, values);
    setup.ContextEvents.showResult(instance, {
        title: setup.t(`${key}.result.title`),
        text: setup.t(`${key}.result.${outcome}`, values || {}),
        outcome,
        tone: tone || "neutral",
        details: details || {},
        chronicle: { titleKey: `${key}.result.title`, textKey: `${key}.result.${outcome}`, values: values || {} }
    });
};
SE.resolve = function (person, action, difficulty, skills, context) {
    return setup.InteractionResolution.resolve(person || null, {
        action,
        context: context || "social",
        difficulty,
        skills,
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: setup.WorldState.locationId()
    });
};
SE.isNewcomerTarget = function (locationId) {
    const days = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.daysSinceArrival === "function"
        ? setup.Reputation.context.daysSinceArrival()
        : setup.WorldState.daysSinceArrival();
    const targeting = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.newcomerTargeting === "function"
        ? setup.Reputation.context.newcomerTargeting(locationId)
        : (days <= 30 ? 1 : 0);
    return days <= 35 && targeting >= 0.30;
};
SE.takeFine = function (amount) {
    const due = Math.max(0, Math.floor(Number(amount) || 0));
    const paid = Math.min(due, Math.max(0, Number(setup.Economy.tokens()) || 0));
    if (paid > 0) setup.Economy.pay(paid);
    return { due, paid, unpaid: Math.max(0, due - paid) };
};
SE.presentVendor = function () {
    const vendors = SE.adults(SE.LOCATIONS.market, ["vendor", "storekeeper", "merchant", "trader"]);
    return SE.choose(vendors.length?vendors:SE.adults(SE.LOCATIONS.market),"vendor")[0] || null;
};
SE.presentGuard = function () {
    const guards = SE.adults(SE.LOCATIONS.gate, ["guard"]);
    return SE.choose(guards.length?guards:SE.adults(SE.LOCATIONS.gate),"guard")[0] || null;
};
SE.presentWarehouseSupervisor = function () {
    const active = setup.Careers && typeof setup.Careers.active === "function" ? setup.Careers.active() : null;
    const type = active && active.district === "warehouses" ? active.type : (setup.Warehouses && setup.Warehouses.activeCareerType ? setup.Warehouses.activeCareerType(setup.Warehouses.ensure()) : "handling");
    return setup.Warehouses && typeof setup.Warehouses.supervisor === "function" ? setup.Warehouses.supervisor(type || "handling") : null;
};
SE.sampleMyceliumWater = function () {
    if (!setup.Drugs || typeof setup.Drugs.substanceState !== "function") return null;
    const record = setup.Drugs.substanceState("myceliumWater");
    if (!record) return null;
    setup.GameTime.advance(15, { source: "drugUse", substance: "myceliumWater", sample: true });
    setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger() - 8, 0, 100));
    setup.PlayerState.adjustStress(-(7));
    setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue() - 6, 0, 100));
    record.totalDoses = Math.max(0, Number(record.totalDoses) || 0) + 0.25;
    record.tolerance = setup.Utils.clamp((Number(record.tolerance) || 0) + 0.45, 0, 100);
    record.dependence = setup.Utils.clamp((Number(record.dependence) || 0) + 0.75, 0, 100);
    record.craving = Math.max(0, (Number(record.craving) || 0) - 12);
    record.activeIntensity = setup.Utils.clamp(Math.max(Number(record.activeIntensity) || 0, 22), 0, 100);
    record.activeQuality = "clean";
    record.activeDecayPer15 = 5;
    record.lastDoseMinute = setup.WorldState.absoluteMinute();
    record.lastQuality = "clean";
    return { dependence: record.dependence, intensity: record.activeIntensity };
};
SE.relicIds = function () {
    return setup.ExpeditionYard && setup.ExpeditionYard.RELICS ? Object.keys(setup.ExpeditionYard.RELICS) : [];
};

SE.openMissingCrate = function (instance) {
    const accuser = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(accuser);
    setup.ContextEvents.openScene(setup.t("story.missingCrate.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.missingCrate.lead", setup.ContextEvents.withGenders(instance, { name })));
        setup.ContextEvents.answers(content, instance);
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.missingCrate.choice.deny"), () => {
            const result = SE.resolve(accuser, "missingCrateDeny", 9, ["persuasion", "composure", "reasoning"]);
            SE.rel(accuser, result.success ? { familiarity: 2, respect: 1 } : { familiarity: 2, trust: -2 });
            if (result.success) return SE.finish(instance, "story.missingCrate", "deny_success", "good", { name });
            const fine = SE.takeFine(4);
            setup.Reputation.district.change(SE.LOCATIONS.warehouses, -2, "missingCrateScapegoat");
            setup.Reputation.bastion.change(-1, "missingCrateScapegoat");
            return SE.finish(instance, "story.missingCrate", "deny_failure", "bad", { name, paid: fine.paid });
        });
        if (!setup.ContextEvents.asked(instance, "inspect")) setup.ContextEvents.addButton(actions, setup.t("story.missingCrate.choice.inspect"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = SE.resolve(accuser, "missingCrateInspect", 8, ["observation", "reasoning", "appraisal"], "work");
            if (result.success) {
                SE.rel(accuser, { familiarity: 4, trust: -4, respect: -2 });
                setup.Reputation.district.change(SE.LOCATIONS.warehouses, 2, "missingCrateCleared");
                return SE.finish(instance, "story.missingCrate", "inspect_success", "good", { name });
            }
            setup.Reputation.district.change(SE.LOCATIONS.warehouses, -1, "missingCrateUnproven");
            /* v0.4.0: finding nothing does not settle the accusation; the player still answers it. */
            return setup.ContextEvents.ask(instance, "inspect", "story.missingCrate.answer.inspect_failure", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.missingCrate.choice.pay"), () => {
            const fine = SE.takeFine(4);
            SE.rel(accuser, { familiarity: 2, respect: -1 });
            return SE.finish(instance, "story.missingCrate", "paid", "neutral", { name, paid: fine.paid });
        }, { disabled: setup.Economy.tokens() < 4 });
        setup.ContextEvents.addButton(actions, setup.t("story.missingCrate.choice.threaten", { name }), () => {
            const result = SE.resolve(accuser, "missingCrateThreaten", 9, ["intimidation", "composure"]);
            SE.rel(accuser, result.success ? { familiarity: 3, fear: 4, respect: -1 } : { familiarity: 3, affinity: -3, trust: -2 });
            if (result.success) return SE.finish(instance, "story.missingCrate", "threaten_success", "neutral", { name });
            setup.Reputation.district.change(SE.LOCATIONS.warehouses, -2, "missingCrateThreat");
            return SE.finish(instance, "story.missingCrate", "threaten_failure", "bad", { name });
        });
    }, "story-missing-crate-modal");
};

SE.openNewcomerPrice = function (instance) {
    const vendor = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(vendor);
    const fair = Math.max(1, Number(instance.fairPrice) || 2);
    const ask = Math.max(fair + 2, Number(instance.askPrice) || fair + 3);
    const canCarry = !setup.Inventory || setup.Inventory.canAdd(1);
    const buy = price => {
        if (setup.Economy.tokens() < price || !canCarry) return false;
        setup.Economy.pay(price);
        setup.Inventory.addSupply("foodRations", 1, { silent: true });
        return true;
    };
    setup.ContextEvents.openScene(setup.t("story.newcomerPrice.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.newcomerPrice.lead", setup.ContextEvents.withGenders(instance, { name, ask })));
        setup.ContextEvents.answers(content, instance);
        const actions = SE.actions(content);
        const around = setup.ContextEvents.answerOf(instance, "askAround");
        if (around && around.success) setup.ContextEvents.addButton(actions, setup.t("story.newcomerPrice.choice.payFair", { fair }), () => {
            if (!buy(fair)) return;
            SE.rel(vendor, { familiarity: 2, respect: -1 });
            return SE.finish(instance, "story.newcomerPrice", "paidFair", "good", { name, ask, fair });
        }, { disabled: setup.Economy.tokens() < fair || !canCarry });
        if (!(around && around.success)) setup.ContextEvents.addButton(actions, setup.t("story.newcomerPrice.choice.pay", { ask }), () => {
            if (!buy(ask)) return;
            SE.rel(vendor, { familiarity: 3, affinity: 1 });
            SE.finish(instance, "story.newcomerPrice", "paid", "neutral", { name, ask, fair });
        }, { disabled: setup.Economy.tokens() < ask || !canCarry });
        if (!(around && around.success)) setup.ContextEvents.addButton(actions, setup.t("story.newcomerPrice.choice.haggle"), () => {
            const result = SE.resolve(vendor, "newcomerPriceHaggle", 8, ["commerce", "appraisal", "persuasion"]);
            if (result.success && buy(fair)) {
                SE.rel(vendor, { familiarity: 3, respect: 2 });
                return SE.finish(instance, "story.newcomerPrice", "haggle_success", "good", { name, ask, fair });
            }
            SE.rel(vendor, { familiarity: 2, affinity: -1 });
            return SE.finish(instance, "story.newcomerPrice", "haggle_failure", "neutral", { name, ask, fair });
        }, { disabled: setup.Economy.tokens() < fair || !canCarry });
        if (!around) setup.ContextEvents.addButton(actions, setup.t("story.newcomerPrice.choice.askAround"), () => {
            setup.GameTime.advance(15, { source: "smallAction", suppressEvents: true });
            const result = SE.resolve(vendor, "newcomerPriceAskAround", 7, ["streetwise", "commerce", "empathy"]);
            SE.rel(vendor, { familiarity: 2, respect: result.success ? -1 : 0 });
            return setup.ContextEvents.ask(instance, "askAround", `story.newcomerPrice.answer.${result.success ? "exposed" : "uncertain"}`, { name, ask, fair }, { success: result.success });
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("story.newcomerPrice.choice.leave"), () => SE.finish(instance, "story.newcomerPrice", "left", "neutral", { name, ask, fair }));
    }, "story-newcomer-price-modal");
};

SE.openBagEmptied = function (instance) {
    const guard = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(guard);
    const hasContraband = setup.Drugs && typeof setup.Drugs.inventoryDoseCount === "function" && setup.Drugs.inventoryDoseCount() > 0;
    setup.ContextEvents.openScene(setup.t("story.bagEmptied.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.bagEmptied.lead", setup.ContextEvents.withGenders(instance, { name })));
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.bagEmptied.choice.obey"), () => {
            setup.PlayerState.adjustStress(2);
            SE.rel(guard, { familiarity: 2 });
            if (hasContraband && setup.Drugs && typeof setup.Drugs.removeDoseFromInventory === "function") {
                setup.Drugs.removeDoseFromInventory(0);
                setup.Reputation.district.change(SE.LOCATIONS.gate, -2, "gateContrabandSearch");
                return SE.finish(instance, "story.bagEmptied", "obey_contraband", "bad", { name });
            }
            return SE.finish(instance, "story.bagEmptied", "obey_clean", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.bagEmptied.choice.protest"), () => {
            const result = SE.resolve(guard, "gateSearchProtest", 9, ["persuasion", "composure", "oratory"]);
            SE.rel(guard, result.success ? { familiarity: 2, respect: 1 } : { familiarity: 3, affinity: -2, respect: -1 });
            if (result.success) return SE.finish(instance, "story.bagEmptied", "protest_success", "good", { name });
            setup.Reputation.district.change(SE.LOCATIONS.gate, -1, "gateSearchArgument");
            return SE.finish(instance, "story.bagEmptied", "protest_failure", "bad", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.bagEmptied.choice.hide"), () => {
            const result = SE.resolve(guard, "gateSearchHide", hasContraband ? 10 : 7, ["deception", "stealth", "composure"]);
            if (result.success) return SE.finish(instance, "story.bagEmptied", "hide_success", "good", { name });
            SE.rel(guard, { familiarity: 4, trust: -3, respect: -2 });
            setup.Reputation.district.change(SE.LOCATIONS.gate, -3, "gateSearchCaughtHiding");
            return SE.finish(instance, "story.bagEmptied", "hide_failure", "bad", { name });
        });
    }, "story-bag-emptied-modal");
};

SE.openSoupFloor = function (instance) {
    const aggressor = SE.person(instance.actorIds && instance.actorIds[0]);
    const witness = SE.person(instance.actorIds && instance.actorIds[1]);
    const name = SE.name(aggressor);
    const witnessName = SE.name(witness);
    setup.ContextEvents.openScene(setup.t("story.soupFloor.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.soupFloor.lead", setup.ContextEvents.withGenders(instance, { name })));
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.soupFloor.choice.eat"), () => {
            setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger() - 12, 0, 100));
            setup.PlayerState.adjustStress(5);
            SE.rel(aggressor, { familiarity: 3, respect: -3 });
            return SE.finish(instance, "story.soupFloor", "ate", "bad", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.soupFloor.choice.demand"), () => {
            const result = SE.resolve(aggressor, "soupFloorDemand", 8, ["intimidation", "persuasion", "composure"]);
            SE.rel(aggressor, result.success ? { familiarity: 3, respect: 2, fear: 1 } : { familiarity: 3, affinity: -2 });
            if (result.success) {
                setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger() - 18, 0, 100));
                return SE.finish(instance, "story.soupFloor", "replacement", "good", { name });
            }
            return SE.finish(instance, "story.soupFloor", "demand_failure", "bad", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.soupFloor.choice.witness"), () => {
            const result = SE.resolve(witness, "soupFloorWitness", 7, ["empathy", "persuasion", "reasoning"]);
            if (result.success) {
                SE.rel(witness, { familiarity: 3, trust: 2 });
                SE.rel(aggressor, { familiarity: 2, respect: -1 });
                setup.PlayerState.setHunger(setup.Utils.clamp(setup.PlayerState.hunger() - 18, 0, 100));
                return SE.finish(instance, "story.soupFloor", "witness_success", "good", { name, witness: witnessName });
            }
            SE.rel(witness, { familiarity: 2, trust: -1 });
            return SE.finish(instance, "story.soupFloor", "witness_silent", "bad", { name, witness: witnessName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.soupFloor.choice.hit", { name }), () => {
            const result = SE.resolve(aggressor, "soupFloorHit", 8, ["combat", "agility", "strength"], "physical");
            if (result.success) {
                SE.rel(aggressor, { familiarity: 4, fear: 4, affinity: -4 });
                setup.Reputation.district.change(SE.LOCATIONS.restaurant, -1, "restaurantBrawl");
                return SE.finish(instance, "story.soupFloor", "hit_success", "neutral", { name });
            }
            setup.Survival.addInjury("bruise", 12, { source: "soupFloorFight" });
            SE.rel(aggressor, { familiarity: 4, affinity: -4, respect: -2 });
            setup.Reputation.district.change(SE.LOCATIONS.restaurant, -2, "restaurantBrawl");
            return SE.finish(instance, "story.soupFloor", "hit_failure", "bad", { name });
        }, { className: "is-danger" });
    }, "story-soup-floor-modal");
};

SE.openThreeTokens = function (instance) {
    const claimant = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(claimant);
    setup.ContextEvents.openScene(setup.t("story.threeTokens.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.threeTokens.lead", setup.ContextEvents.withGenders(instance, { name })));
        setup.ContextEvents.answers(content, instance);
        const actions = SE.actions(content);
        const tried = id => setup.ContextEvents.asked(instance, id);
        setup.ContextEvents.addButton(actions, setup.t("story.threeTokens.choice.pay"), () => {
            setup.Economy.pay(3);
            SE.rel(claimant, { familiarity: 3, respect: -2, affinity: 1 });
            SE.finish(instance, "story.threeTokens", "paid", "neutral", { name });
        }, { disabled: setup.Economy.tokens() < 3 });
        if (!tried("ask")) setup.ContextEvents.addButton(actions, setup.t("story.threeTokens.choice.ask"), () => {
            setup.GameTime.advance(15, { source: "smallAction", suppressEvents: true });
            const result = SE.resolve(claimant, "threeTokensAskAround", 7, ["streetwise", "reasoning", "empathy"]);
            SE.rel(claimant, { familiarity: 2, respect: result.success ? -2 : 0 });
            if (result.success) return SE.finish(instance, "story.threeTokens", "exposed", "good", { name });
            return setup.ContextEvents.ask(instance, "ask", "story.threeTokens.answer.uncertain", { name });
        }, { className: "is-discussion" });
        if (!tried("threaten")) setup.ContextEvents.addButton(actions, setup.t("story.threeTokens.choice.threaten", { name }), () => {
            const result = SE.resolve(claimant, "threeTokensThreaten", 8, ["intimidation", "composure"]);
            SE.rel(claimant, result.success ? { familiarity: 3, fear: 4, respect: 1 } : { familiarity: 3, affinity: -3, respect: -2 });
            if (result.success) return SE.finish(instance, "story.threeTokens", "threat_success", "neutral", { name });
            return setup.ContextEvents.ask(instance, "threaten", "story.threeTokens.answer.threat_failure", { name });
        });
        if (!tried("bluff")) setup.ContextEvents.addButton(actions, setup.t("story.threeTokens.choice.bluff"), () => {
            const result = SE.resolve(claimant, "threeTokensBluff", 8, ["deception", "streetwise", "composure"]);
            SE.rel(claimant, result.success ? { familiarity: 3, respect: 2 } : { familiarity: 3, affinity: -2 });
            if (result.success) return SE.finish(instance, "story.threeTokens", "bluff_success", "good", { name });
            return setup.ContextEvents.ask(instance, "bluff", "story.threeTokens.answer.bluff_failure", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.threeTokens.choice.walk"), () => {
            SE.rel(claimant, { familiarity: 2, respect: 1 });
            SE.finish(instance, "story.threeTokens", "walked", "neutral", { name });
        });
    }, "story-three-tokens-modal");
};

SE.openForemanFavor = function (instance) {
    const foreman = SE.person(instance.actorIds && instance.actorIds[0]) || SE.presentWarehouseSupervisor();
    const name = SE.name(foreman);
    const active = setup.Careers.active();
    const data = active && active.district === "warehouses" && setup.Warehouses ? setup.Warehouses.careerData(active.type, active.state) : null;
    setup.ContextEvents.openScene(setup.t("story.foremanFavor.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.foremanFavor.lead", setup.ContextEvents.withGenders(instance, { name })));
        setup.ContextEvents.answers(content, instance);
        const actions = SE.actions(content);
        if (!setup.ContextEvents.asked(instance, "ration")) setup.ContextEvents.addButton(actions, setup.t("story.foremanFavor.choice.ration"),
            () => setup.ContextEvents.ask(instance, "ration", "story.foremanFavor.answer.ration", { name }), { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("story.foremanFavor.choice.accept"), () => {
            SE.rel(foreman, { familiarity: 5, affinity: 4, trust: 5, respect: 2 });
            if (data && data.career) data.career.standing = setup.Utils.clamp((Number(data.career.standing) || 0) + 4, -100, 100);
            setup.ContextEvents.setFact("warehouseForemanComplicity", { foremanId: foreman && foreman.id, day: setup.WorldState.currentDay() });
            setup.Warehouses.changeSuspicion(2);
            return SE.finish(instance, "story.foremanFavor", "accepted", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.foremanFavor.choice.refuse"), () => {
            SE.rel(foreman, { familiarity: 3, trust: -1, respect: 1 });
            return SE.finish(instance, "story.foremanFavor", "refused", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.foremanFavor.choice.negotiate"), () => {
            const result = SE.resolve(foreman, "foremanFavorNegotiate", 9, ["commerce", "deception", "persuasion"], "work");
            if (result.success) {
                setup.Economy.credit(4);
                SE.rel(foreman, { familiarity: 5, affinity: 3, trust: 4, respect: 3 });
                if (data && data.career) data.career.standing = setup.Utils.clamp((Number(data.career.standing) || 0) + 3, -100, 100);
                setup.ContextEvents.setFact("warehouseForemanComplicity", { foremanId: foreman && foreman.id, day: setup.WorldState.currentDay(), paid: true });
                return SE.finish(instance, "story.foremanFavor", "negotiated", "good", { name });
            }
            SE.rel(foreman, { familiarity: 3, respect: -1 });
            return SE.finish(instance, "story.foremanFavor", "negotiate_failure", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.foremanFavor.choice.report"), () => {
            const result = SE.resolve(foreman, "foremanFavorReport", 10, ["reasoning", "deception", "composure"]);
            SE.rel(foreman, { familiarity: 5, affinity: -5, trust: -6, resentment: 4 });
            setup.Warehouses.changeSuspicion(result.success ? -2 : 4);
            setup.Reputation.district.change(SE.LOCATIONS.warehouses, result.success ? 2 : -2, "foremanFavorReport");
            return SE.finish(instance, "story.foremanFavor", result.success ? "reported" : "report_failed", result.success ? "good" : "bad", { name });
        });
    }, "story-foreman-favor-modal");
};

SE.openClearWater = function (instance) {
    const worker = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(worker);
    const CE = setup.ContextEvents;
    /* v0.4.0: asking where the water comes from is a question, not an ending. */
    const source = CE.answerOf(instance, "source");
    const closed = Boolean(source && !source.success);
    CE.openScene(setup.t("story.clearWater.title"), content => {
        CE.paragraph(content, setup.t("story.clearWater.lead", CE.withGenders(instance, { name })));
        CE.answers(content, instance);
        const actions = SE.actions(content);
        if (!closed) CE.addButton(actions, setup.t("story.clearWater.choice.try"), () => {
            const sample = SE.sampleMyceliumWater();
            SE.rel(worker, { familiarity: 4, affinity: 2, trust: 2 });
            CE.setFact("sampledPressWater", { day: setup.WorldState.currentDay(), workerId: worker && worker.id });
            return SE.finish(instance, "story.clearWater", "tried", sample ? "good" : "neutral", { name });
        });
        CE.addButton(actions, setup.t(closed ? "story.clearWater.choice.back" : "story.clearWater.choice.refuse"), () => {
            SE.rel(worker, { familiarity: 2 });
            return SE.finish(instance, "story.clearWater", closed ? "backed" : "refused", "neutral", { name });
        });
        if (!source) CE.addButton(actions, setup.t("story.clearWater.choice.source"), () => {
            const result = SE.resolve(worker, "clearWaterSource", 8, ["streetwise", "empathy", "mycology"]);
            SE.rel(worker, result.success ? { familiarity: 4, trust: 3 } : { familiarity: 3, trust: -1 });
            if (result.success) CE.setFact("pressWaterDiversionKnown", true);
            return CE.ask(instance, "source", `story.clearWater.answer.${result.success ? "source_success" : "source_failure"}`, { name }, { success: result.success });
        }, { className: "is-discussion" });
        CE.addButton(actions, setup.t("story.clearWater.choice.report", { name }), () => {
            SE.rel(worker, { familiarity: 5, affinity: -5, trust: -6, resentment: 5 });
            setup.Reputation.district.change(SE.LOCATIONS.mycelium, 1, "reportedPressWater");
            CE.setFact("reportedPressWater", { day: setup.WorldState.currentDay(), workerId: worker && worker.id });
            return SE.finish(instance, "story.clearWater", "reported", "neutral", { name });
        });
    }, "story-clear-water-modal");
};

SE.openNotEvenThere = function (instance) {
    const accuser = SE.person(instance.actorIds && instance.actorIds[0]);
    const defender = SE.person(instance.actorIds && instance.actorIds[1]);
    const accuserName = SE.name(accuser);
    const defenderName = SE.name(defender);
    setup.ContextEvents.openScene(setup.t("story.notEvenThere.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.notEvenThere.lead", setup.ContextEvents.withGenders(instance, { accuser: accuserName, defender: defenderName })));
        setup.ContextEvents.answers(content, instance);
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.notEvenThere.choice.thank", { defender: defenderName }), () => {
            SE.rel(defender, { familiarity: 4, affinity: 3, trust: 3, respect: 1 });
            SE.rel(accuser, { familiarity: 2, respect: -1 });
            return SE.finish(instance, "story.notEvenThere", "thanked", "good", { accuser: accuserName, defender: defenderName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.notEvenThere.choice.shrug"), () => {
            SE.rel(defender, { familiarity: 2, respect: 1 });
            return SE.finish(instance, "story.notEvenThere", "shrugged", "neutral", { accuser: accuserName, defender: defenderName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.notEvenThere.choice.confront", { accuser: accuserName }), () => {
            const result = SE.resolve(accuser, "notEvenThereConfront", 8, ["intimidation", "oratory", "composure"], "work");
            SE.rel(defender, { familiarity: 3, respect: result.success ? 2 : 0 });
            SE.rel(accuser, result.success ? { familiarity: 4, fear: 3, respect: -1 } : { familiarity: 4, affinity: -3, resentment: 3 });
            return SE.finish(instance, "story.notEvenThere", result.success ? "confront_success" : "confront_failure", result.success ? "good" : "bad", { accuser: accuserName, defender: defenderName });
        });
        if (!setup.ContextEvents.asked(instance, "askWhy")) setup.ContextEvents.addButton(actions, setup.t("story.notEvenThere.choice.askWhy", { defender: defenderName }), () => {
            SE.rel(defender, { familiarity: 4, affinity: 2, trust: 2 });
            return setup.ContextEvents.ask(instance, "askWhy", "story.notEvenThere.answer.asked", { accuser: accuserName, defender: defenderName });
        }, { className: "is-discussion" });
    }, "story-not-even-there-modal");
};

SE.openVerrierObject = function (instance) {
    const medic = SE.person(instance.actorIds && instance.actorIds[0]);
    const name = SE.name(medic);
    const relicId = instance.relicId;
    const item = relicId ? setup.t(`item.${relicId}`) : setup.t("ui.unknown");
    const CE = setup.ContextEvents;
    CE.openScene(setup.t("story.verrierObject.title"), content => {
        CE.paragraph(content, setup.t("story.verrierObject.lead", CE.withGenders(instance, { name })));
        CE.answers(content, instance);
        const actions = SE.actions(content);
        /* v0.4.0: looking and asking stay in the scene; helping or leaving decides. */
        if (!CE.asked(instance, "observe")) CE.addButton(actions, setup.t("story.verrierObject.choice.observe"), () => {
            const result = SE.resolve(medic, "verrierObjectObserve", 8, ["observation", "mycology", "reasoning"], "work");
            return CE.ask(instance, "observe", `story.verrierObject.answer.${result.success ? "observe_success" : "observe_failure"}`, { name, item }, { success: result.success });
        }, { className: "is-discussion" });
        if (!CE.asked(instance, "ask")) CE.addButton(actions, setup.t("story.verrierObject.choice.ask", { name }), () => {
            SE.rel(medic, { familiarity: 2, trust: 1 });
            return CE.ask(instance, "ask", "story.verrierObject.answer.asked", { name, item });
        }, { className: "is-discussion" });
        CE.addButton(actions, setup.t("story.verrierObject.choice.help"), () => {
            setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
            const result = SE.resolve(medic, "verrierObjectHelp", 9, ["medicine", "mycology", "composure", "crafting"], "work");
            if (result.success && relicId && setup.Inventory && setup.Inventory.canAdd(1) && setup.Inventory.addItem(relicId, { silent: true })) {
                SE.rel(medic, { familiarity: 3, respect: 2 });
                return SE.finish(instance, "story.verrierObject", "help_kept", "good", { name, item });
            }
            if (result.success) return SE.finish(instance, "story.verrierObject", "help_no_space", "neutral", { name, item });
            setup.PlayerState.adjustStress(4);
            return SE.finish(instance, "story.verrierObject", "help_failure", "bad", { name, item });
        });
        CE.addButton(actions, setup.t("story.verrierObject.choice.leave", { name }), () => SE.finish(instance, "story.verrierObject", "left", "neutral", { name, item }));
    }, "story-verrier-object-modal");
};

SE.openIgnifereForge = function (instance) {
    setup.ContextEvents.openScene(setup.t("story.ignifereForge.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.ignifereForge.lead"));
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.ignifereForge.choice.cool"), () => {
            const result = SE.resolve(null, "ignifereCoolRoute", 8, ["trapping", "instinct", "survival"], "physical");
            if (result.success) {
                setup.Reputation.district.change(SE.LOCATIONS.forge, 2, "ignifereContained");
                return SE.finish(instance, "story.ignifereForge", "cool_success", "good");
            }
            setup.Survival.addInjury("laceration", 16, { source: "ignifereBite", bodyPart: "hand" });
            return SE.finish(instance, "story.ignifereForge", "cool_failure", "bad");
        });
        setup.ContextEvents.addButton(actions, setup.t("story.ignifereForge.choice.tongs"), () => {
            const result = SE.resolve(null, "ignifereTongs", 10, ["agility", "combat", "instinct"], "physical");
            if (result.success) {
                setup.Reputation.district.change(SE.LOCATIONS.forge, 2, "ignifereKilled");
                return SE.finish(instance, "story.ignifereForge", "tongs_success", "good");
            }
            setup.Survival.addInjury("laceration", 22, { source: "ignifereBite" });
            return SE.finish(instance, "story.ignifereForge", "tongs_failure", "bad");
        }, { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("story.ignifereForge.choice.worker"), () => {
            const result = SE.resolve(null, "ignifereRescueWorker", 9, ["agility", "medicine", "composure"], "physical");
            if (result.success) {
                setup.Reputation.district.change(SE.LOCATIONS.forge, 1, "ignifereRescue");
                return SE.finish(instance, "story.ignifereForge", "worker_success", "good");
            }
            setup.Survival.addInjury("cut", 12, { source: "ignifereRescue" });
            return SE.finish(instance, "story.ignifereForge", "worker_failure", "bad");
        });
        setup.ContextEvents.addButton(actions, setup.t("story.ignifereForge.choice.back"), () => SE.finish(instance, "story.ignifereForge", "backed", "neutral"));
    }, "story-ignifere-forge-modal");
};

SE.openHumStops = function (instance) {
    if(setup.HumActivity?.mode?.()!=="silence")setup.HumActivity?.applyShift?.("silence");
    const locationId = Number(instance.context && instance.context.locationId) || setup.WorldState.locationId();
    const CE = setup.ContextEvents;
    CE.openScene(setup.t("story.humStops.title"), content => {
        CE.paragraph(content, setup.t("story.humStops.lead"));
        CE.answers(content, instance);
        const actions = SE.actions(content);
        /* v0.4.0: watching and asking stay in the scene; staying still or going on decides. */
        if (!CE.asked(instance, "observe")) CE.addButton(actions, setup.t("story.humStops.choice.observe"), () => {
            const result = SE.resolve(null, "humStopsObserve", 8, ["observation", "empathy", "instinct"]);
            CE.setFact("humSilenceWitnessed", true);
            return CE.ask(instance, "observe", `story.humStops.answer.${result.success ? "observe_success" : "observe_failure"}`, {}, { success: result.success });
        }, { className: "is-discussion" });
        if (!CE.asked(instance, "ask")) CE.addButton(actions, setup.t("story.humStops.choice.ask"), () => {
            const result = SE.resolve(null, "humStopsAsk", 7, ["learning", "persuasion", "empathy"]);
            CE.setFact("humSilenceWitnessed", true);
            return CE.ask(instance, "ask", `story.humStops.answer.${result.success ? "ask_success" : "ask_failure"}`, {}, { success: result.success });
        }, { className: "is-discussion" });
        CE.addButton(actions, setup.t("story.humStops.choice.listen"), () => {
            CE.setFact("humSilenceWitnessed", true);
            setup.PlayerState.adjustStress(3);
            if (locationId === SE.LOCATIONS.assembly) setup.Reputation.district.change(SE.LOCATIONS.assembly, 1, "humSilenceShared");
            return SE.finish(instance, "story.humStops", "listened", "neutral");
        });
        CE.addButton(actions, setup.t("story.humStops.choice.ignore"), () => SE.finish(instance, "story.humStops", "ignored", "neutral"));
    }, "story-hum-stops-modal");
};

SE.openNextNewcomer = function (instance) {
    const guard = SE.person(instance.actorIds && instance.actorIds[0]);
    const mocker = SE.person(instance.actorIds && instance.actorIds[1]);
    const guardName = SE.name(guard);
    const mockerName = SE.name(mocker);
    setup.ContextEvents.openScene(setup.t("story.nextNewcomer.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("story.nextNewcomer.lead", setup.ContextEvents.withGenders(instance, { guard: guardName, mocker: mockerName })));
        const actions = SE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("story.nextNewcomer.choice.defend", { mocker: mockerName }), () => {
            const result = SE.resolve(mocker, "nextNewcomerDefend", 7, ["persuasion", "oratory", "intimidation"]);
            SE.rel(mocker, result.success ? { familiarity: 2, respect: 1 } : { familiarity: 2, affinity: -2 });
            setup.Reputation.bastion.change(result.success ? 1 : 0, "defendedNewcomer");
            return SE.finish(instance, "story.nextNewcomer", result.success ? "defend_success" : "defend_failure", result.success ? "good" : "neutral", { guard: guardName, mocker: mockerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.nextNewcomer.choice.advice"), () => {
            setup.Reputation.bastion.change(1, "helpedNewcomer");
            return SE.finish(instance, "story.nextNewcomer", "advice", "good", { guard: guardName, mocker: mockerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.nextNewcomer.choice.exploit"), () => {
            const result = SE.resolve(null, "nextNewcomerExploit", 7, ["deception", "commerce", "streetwise"]);
            if (result.success) setup.Economy.credit(2);
            setup.Reputation.bastion.change(result.success ? -1 : -2, "exploitedNewcomer");
            return SE.finish(instance, "story.nextNewcomer", result.success ? "exploit_success" : "exploit_failure", result.success ? "neutral" : "bad", { guard: guardName, mocker: mockerName });
        });
        setup.ContextEvents.addButton(actions, setup.t("story.nextNewcomer.choice.ignore"), () => SE.finish(instance, "story.nextNewcomer", "ignored", "neutral", { guard: guardName, mocker: mockerName }));
    }, "story-next-newcomer-modal");
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const oneShot = (definition) => setup.ContextEvents.register(Object.assign({
        repeatPolicy: "once",
        difficultyTone: "neutral",
        trigger: { sources: ["travel", "wait", "ambient", "smallAction"] }
    }, definition));

    oneShot({
        id: "story_missing_crate", family: "newcomer_scapegoat", weight: 24,
        trigger: { locationIds: [SE.LOCATIONS.warehouses], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.isNewcomerTarget(SE.LOCATIONS.warehouses) && SE.adults(SE.LOCATIONS.warehouses).length >= 1,
        createInstance: () => { const actor = SE.choose(SE.adults(SE.LOCATIONS.warehouses),"missingCrate")[0]; return actor ? { actorIds: [actor.id] } : null; },
        open: SE.openMissingCrate
    });
    oneShot({
        id: "story_newcomer_price", family: "newcomer_exploitation", weight: 22,
        trigger: { locationIds: [SE.LOCATIONS.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.isNewcomerTarget(SE.LOCATIONS.market) && Boolean(SE.presentVendor()),
        createInstance: () => {
            const vendor = SE.presentVendor();
            const fair = setup.CentralSquare && typeof setup.CentralSquare.dailyPrice === "function" ? setup.CentralSquare.dailyPrice("foodRation") : 2;
            return vendor ? { actorIds: [vendor.id], fairPrice: fair, askPrice: fair + 3 } : null;
        },
        open: SE.openNewcomerPrice
    });
    oneShot({
        id: "story_bag_emptied", family: "newcomer_authority", weight: 20,
        trigger: { locationIds: [SE.LOCATIONS.gate], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.isNewcomerTarget(SE.LOCATIONS.gate) && Boolean(SE.presentGuard()),
        createInstance: () => { const guard = SE.presentGuard(); return guard ? { actorIds: [guard.id] } : null; },
        open: SE.openBagEmptied
    });
    oneShot({
        id: "story_soup_floor", family: "newcomer_humiliation", weight: 18,
        trigger: { locationIds: [SE.LOCATIONS.restaurant], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.isNewcomerTarget(SE.LOCATIONS.restaurant) && SE.adults(SE.LOCATIONS.restaurant).length >= 2,
        createInstance: () => { const people = setup.RNG.shuffle(SE.adults(SE.LOCATIONS.restaurant), "soup-floor-cast").slice(0, 2); return people.length === 2 ? { actorIds: people.map(person => person.id) } : null; },
        open: SE.openSoupFloor
    });
    oneShot({
        id: "story_three_tokens", family: "newcomer_exploitation", weight: 20,
        trigger: { locationIds: [SE.LOCATIONS.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.isNewcomerTarget(SE.LOCATIONS.lower) && SE.adults(SE.LOCATIONS.lower).length >= 1,
        createInstance: () => { const claimant = SE.choose(SE.adults(SE.LOCATIONS.lower),"threeTokens")[0]; return claimant ? { actorIds: [claimant.id] } : null; },
        open: SE.openThreeTokens
    });
    oneShot({
        id: "story_foreman_favor", family: "warehouse_corruption", weight: 14,
        trigger: { locationIds: [SE.LOCATIONS.warehouses], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => {
            const active = setup.Careers && setup.Careers.active ? setup.Careers.active() : null;
            return Boolean(active && active.district === "warehouses" && active.shifts >= 1 && SE.presentWarehouseSupervisor());
        },
        createInstance: () => { const foreman = SE.presentWarehouseSupervisor(); return foreman ? { actorIds: [foreman.id] } : null; },
        open: SE.openForemanFavor
    });
    oneShot({
        id: "story_clear_water", family: "mycelium_water", weight: 16,
        trigger: { locationIds: [SE.LOCATIONS.mycelium], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.adults(SE.LOCATIONS.mycelium).length >= 1,
        createInstance: () => { const worker = SE.choose(SE.adults(SE.LOCATIONS.mycelium),"clearWater")[0]; return worker ? { actorIds: [worker.id] } : null; },
        open: SE.openClearWater
    });
    oneShot({
        id: "story_not_even_there", family: "workplace_social", weight: 14,
        trigger: { locationIds: [SE.LOCATIONS.market, 5, SE.LOCATIONS.mycelium, SE.LOCATIONS.warehouses, SE.LOCATIONS.forge, SE.LOCATIONS.restaurant, SE.LOCATIONS.infirmary, 11, SE.LOCATIONS.gate], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: context => {
            const active = setup.Careers && setup.Careers.active ? setup.Careers.active() : null;
            const locationId = Number(context && context.locationId) || setup.WorldState.locationId();
            return Boolean(active && setup.Careers.activeLocationId(active) === locationId && active.shifts >= 2 && SE.adults(locationId).length >= 2);
        },
        createInstance: context => {
            const locationId = Number(context && context.locationId) || setup.WorldState.locationId();
            const people = setup.RNG.shuffle(SE.adults(locationId), "not-even-there-cast").slice(0, 2);
            return people.length === 2 ? { actorIds: people.map(person => person.id) } : null;
        },
        open: SE.openNotEvenThere
    });
    oneShot({
        id: "story_verrier_object", family: "infirmary_bestiary", weight: 12,
        trigger: { locationIds: [SE.LOCATIONS.infirmary], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => SE.adults(SE.LOCATIONS.infirmary).length >= 1 && SE.relicIds().length >= 1,
        createInstance: () => {
            const medic = SE.choose(SE.adults(SE.LOCATIONS.infirmary, ["medic", "pharmacist"]),"verrierMedic")[0] || SE.choose(SE.adults(SE.LOCATIONS.infirmary),"verrierMedicFallback")[0];
            const ids = SE.relicIds();
            const relicId = ids.length ? ids[setup.RNG.int(0, ids.length - 1, "verrier-relic")] : null;
            return medic && relicId ? { actorIds: [medic.id], relicId } : null;
        },
        open: SE.openVerrierObject
    });
    oneShot({
        id: "story_ignifere_forge", family: "forge_bestiary", weight: 14,
        trigger: { locationIds: [SE.LOCATIONS.forge], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => true,
        createInstance: () => ({}),
        open: SE.openIgnifereForge
    });
    oneShot({
        id: "story_hum_stops", family: "hum_anomaly", weight: 7,
        trigger: { locationIds: [SE.LOCATIONS.market, SE.LOCATIONS.assembly], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => true,
        createInstance: () => ({}),
        open: SE.openHumStops
    });
    oneShot({
        id: "story_next_newcomer", family: "newcomer_cycle", weight: 10,
        trigger: { locationIds: [SE.LOCATIONS.gate], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => {
            const days = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.daysSinceArrival === "function"
                ? setup.Reputation.context.daysSinceArrival()
                : setup.WorldState.daysSinceArrival();
            return days >= 14 && SE.adults(SE.LOCATIONS.gate).length >= 2;
        },
        createInstance: () => {
            const guard = SE.presentGuard();
            const others = SE.adults(SE.LOCATIONS.gate).filter(person => !guard || person.id !== guard.id);
            const mocker = SE.choose(others,"newcomerMocker")[0];
            return guard && mocker ? { actorIds: [guard.id, mocker.id] } : null;
        },
        open: SE.openNextNewcomer
    });
}
