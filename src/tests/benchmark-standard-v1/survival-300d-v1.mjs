#!/usr/bin/env node
import path from "node:path";
import {narrativeBot} from "./narrative-bot-v1.mjs";
import {PERSONAS,DESTINATIONS} from "./profiles-v1.mjs";
import {createExplorateurFidele} from "./explorateur-fidele-v1.mjs";
import fs from "node:fs";
import { performance } from "node:perf_hooks";
import { createNarrativePolicyBot } from "../narrative-policy-bot-230.mjs";
import { fileURLToPath } from "node:url";
import { loadAndValidateManifest, createBundle } from "../../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "../runtime-fixture.mjs";
import { summarizeSimulationResults, validateSimulationMortality, validateSimulationResult } from "../simulation-utils.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const validation = loadAndValidateManifest();
const bundle = createBundle(validation);

function argument(name, fallback = null) {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 && process.argv[index + 1] !== undefined ? process.argv[index + 1] : fallback;
}

const requestedDays = argument("days");
const requestedDifficulty = argument("difficulty");
const requestedProfile = argument("profile", "newcomer");
const socialStyle = argument('social-style','habitue');
const cohortLabel = argument('world','A');
const outFile = argument('out');
const flushCriticalTimers = process.argv.includes('--flush-critical');
const progressStep=Number(argument('progress-every','20'))||20;
if(!PERSONAS[socialStyle])throw Error("social-style must be a pinned STANDARD V1 personality");
const requestedPolicy = argument("social-policy");
if (requestedPolicy && !["aider", "exploiter", "ignorer"].includes(requestedPolicy)) {
    console.error("--social-policy must be aider, exploiter or ignorer"); process.exit(2);
}
const cohort = argument("cohort");
const seededCase = process.argv.includes("--seed-case");
const summaryOnly = process.argv.includes("--summary-only");
const requestedMaxDeathRate = argument("max-death-rate");
const maxDeathRate = requestedMaxDeathRate === null ? null : Number(requestedMaxDeathRate);
if (maxDeathRate !== null && (!Number.isFinite(maxDeathRate) || maxDeathRate < 0 || maxDeathRate > 1)) {
    console.error("max-death-rate must be a number between 0 and 1.");
    process.exit(2);
}
const runs = Math.max(1, Number(argument("runs", 1)) || 1);
const daySets = [Math.max(1, Number(requestedDays) || 300)];
const difficulties = requestedDifficulty ? [requestedDifficulty] : ["easy", "medium", "hard"];
const validDifficulties = new Set(["easy", "medium", "hard", "impossible"]);
if (difficulties.some(id => !validDifficulties.has(id))) {
    console.error("Difficulty must be easy, medium, hard or impossible.");
    process.exit(2);
}
const profiles = [requestedProfile];
const validProfiles = new Set(["newcomer", "established"]);
if (profiles.some(id => !validProfiles.has(id))) {
    console.error("Profile must be newcomer or established.");
    process.exit(2);
}

function absoluteMinute(setup) {
    return ((setup.WorldState.currentDay() - 1) * 1440)
        + (setup.WorldState.currentHour() * 60)
        + setup.WorldState.currentMinute();
}

function advanceToNext(setup, hour, minute = 0) {
    const now = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
    const target = hour * 60 + minute;
    let delta = target - now;
    if (delta <= 0) delta += 1440;
    setup.GameTime.advance(delta);
}

function needs(setup) {
    return {
        health: Number(setup.PlayerState.health()) || 0,
        hunger: Number(setup.PlayerState.hunger()) || 0,
        thirst: Number(setup.PlayerState.thirst()) || 0,
        fatigue: Number(setup.PlayerState.fatigue()) || 0,
        stress: Number(setup.PlayerState.stress()) || 0
    };
}

function useSupplies(setup) {
    let guard = 0;
    while (setup.PlayerState.hunger() >= 48 && setup.Economy.supply("foodRations") > 0 && guard < 3) {
        setup.Survival.consumeRation();
        guard += 1;
    }
    guard = 0;
    while (setup.PlayerState.thirst() >= 42 && setup.Economy.supply("waterFlasks") > 0 && guard < 4) {
        setup.Survival.drinkFlask();
        guard += 1;
    }
}


function recoverUntilNextMorning(setup, relocate = id => setup.World.arrive(id)) {
    relocate(10);
    useSupplies(setup);
    const minute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
    if (minute < 17 * 60 && setup.PlayerState.fatigue() >= 35) {
        setup.Housing.rest(4);
        useSupplies(setup);
    }
    const afterNap = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
    if (afterNap < 21 * 60) setup.GameTime.advance((21 * 60) - afterNap);
    useSupplies(setup);
    setup.Housing.rest(8);
    useSupplies(setup);
    if (!setup.Survival.ensure().dead) {
        const wakeMinute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
        /* If a collapse interrupted sleep and the infirmary rescue carries the
           clock past 07:00, do not force an almost-24-hour awake wait merely to
           realign the simulator. Resume from the actual post-rescue time. */
        if (wakeMinute < 7 * 60) setup.GameTime.advance((7 * 60) - wakeMinute);
    }
}


function eatCommunalMealIfUseful(setup, stats, relocate = id => setup.World.arrive(id)) {
    if (setup.PlayerState.hunger() < 28) return false;
    relocate(9);
    setup.CommunalRestaurant.ensure();
    if (!setup.CommunalRestaurant.mealWindow()) return false;
    const price = setup.CommunalRestaurant.mealPrice();
    if (setup.Economy.tokens() < price) return false;
    const before = setup.Economy.tokens();
    const result = setup.CommunalRestaurant.eatMeal();
    if (setup.Economy.tokens() < before) {
        stats.purchases.meals += 1;
        return true;
    }
    return Boolean(result);
}

function buyEssentials(setup, stats, relocate = id => setup.World.arrive(id)) {
    relocate(4);
    if (typeof setup.CentralSquare.prepareVisit === "function") setup.CentralSquare.prepareVisit();
    setup.CentralSquare.ensure();
    for (const [itemId, resource, target] of [["foodRation", "foodRations", 3], ["waterFlask", "waterFlasks", 4]]) {
        let attempts = 0;
        while (setup.Economy.supply(resource) < target && attempts < 8) {
            const price = setup.CentralSquare.dailyPrice(itemId);
            if (setup.Economy.tokens() < price || !setup.CentralSquare.buyItem(itemId)) break;
            stats.purchases[itemId] += 1;
            attempts += 1;
        }
    }
}

function ensureMarketCareer(setup, profile = "newcomer") {
    const state = setup.CentralSquare.ensure();
    state.marketCareer.grade = profile === "established"
        ? Math.max(2, Number(state.marketCareer.grade) || 0)
        : Math.max(0, Number(state.marketCareer.grade) || 0);
    state.marketCareer.shifts = Math.max(0, Number(state.marketCareer.shifts) || 0);
    state.marketCareer.standing = Number(state.marketCareer.standing) || 0;
    state.activeCareer = "market";
    state.lastCareer = "market";
    const supervisor = setup.CentralSquare.marketSupervisor();
    if (supervisor) state.marketCareer.supervisorId = supervisor.id;
    setup.CentralSquare.syncEmployment(state);
    return { state, supervisor };
}

function maybePromote(setup) {
    const state = setup.CentralSquare.ensure();
    const career = state.marketCareer;
    if (!career || career.pendingPromotion === null || career.pendingPromotion === undefined) return false;
    /* The live career stores pendingPromotion as the numeric target grade, not
       as a MARKET_GRADES id. Keep the audit bot on the exact same contract. */
    const next = Number(career.pendingPromotion);
    if (!Number.isInteger(next) || next <= Number(career.grade) || !setup.CentralSquare.MARKET_GRADES[next]) return false;
    /* Long-run audit strategy accepts promotions whenever the game offers one;
       requirements and offer timing remain those of the real career system. */
    career.grade = next;
    career.pendingPromotion = null;
    setup.CentralSquare.syncEmployment(state);
    return true;
}

function chooseBook(setup) {
    const preferredSkills = new Set(["appraisal", "streetwise", "persuasion", "learning"]);
    return setup.Learning.availableBookIds()
        .map(id => setup.Learning.BOOKS[id])
        .filter(Boolean)
        .sort((a, b) => (preferredSkills.has(b.skill) ? 1 : 0) - (preferredSkills.has(a.skill) ? 1 : 0) || a.price - b.price)[0] || null;
}

function simulate(days, difficulty, profile, runIndex) {
    const runtime = createRuntime(bundle);
    const { setup, State, context } = runtime;
    context.document.body.appendChild=()=>{};
    context.document.body.contains=()=>true;
    context.settings.soupirDifficulty = difficulty;
    const simulationSeed = `benchmark300:v059:${cohortLabel}:${runIndex}`; // paired across difficulties and policies
    State.variables = baseVariables(setup, {
        /* Horizons 30/60/100 must be prefixes of the same deterministic world
           for a given cohort/run. Including `days` here made longitudinal
           comparisons meaningless because every horizon generated a different
           character and world. */
        rngState: { version: 1, seed: simulationSeed, counters: {}, persistent: {} },
        day: 1,
        hour: 7,
        minute: 0,
        location: "centralSquare",
        locationId: 4,
        health: 100,
        hunger: 18,
        thirst: 12,
        fatigue: 8,
        stress: 28,
        foodRations: profile === "established" ? 8 : 2,
        waterFlasks: profile === "established" ? 10 : 1,
        money: profile === "established" ? 50 : seededCase ? 65 : 12,
        character: setup.CharacterCreation.newCharacter(),
        npcPopulation: []
    });
    State.passage = "LongRunSimulation";

    /* Newcomer balance runs must represent characters the player can actually
       create. Reuse the game's real archived-identity randomizer so age, sex,
       appearance, former occupation, background, traits/age burdens and all
       starting skill points are generated under the same legality rules as the
       playable character-creation shortcut. The seeded RNG keeps every run
       reproducible. Established references intentionally retain their historical
       fixed profile so long-term regression comparisons remain stable. */
    if (profile === "newcomer") {
        setup.CharacterCreation.generateRandomCharacter();
    } else {
        const character = setup.CharacterCreation.ensureCharacter();
        character.skillAdvances.observation = Math.max(1, Number(character.skillAdvances.observation) || 0);
        character.skillAdvances.appraisal = Math.max(2, Number(character.skillAdvances.appraisal) || 0);
        character.skillAdvances.persuasion = Math.max(1, Number(character.skillAdvances.persuasion) || 0);
    }

    setup.NPC.ensurePopulation();
    setup.Mentors.ensureAssignments();
    setup.Housing.assign("private");
    const housing = setup.Housing.ensure();
    housing.levels.bedding = profile === "established"
        ? Math.max(3, Number(housing.levels.bedding) || 0)
        : Math.max(1, Number(housing.levels.bedding) || 0);
    housing.durability.bedding = profile === "established"
        ? Math.max(90, Number(housing.durability.bedding) || 0)
        : Math.max(55, Number(housing.durability.bedding) || 0);
    const { supervisor } = ensureMarketCareer(setup, profile);
    // Browser zero-delay critical-collapse callbacks do not run inside a
    // synchronous Node benchmark. Flush just that gameplay consequence after
    // each atomic time advance, as a browser would between player actions.
    let flushingCritical = false;
    function flushCritical() {
        if (!flushCriticalTimers || flushingCritical) return;
        const state = setup.Survival.ensure({skipRecovery:true});
        if (!state.pendingCollapse || !state.collapseScheduled || state.dead) return;
        flushingCritical = true;
        try { setup.Survival.resolveCollapse(); }
        finally { flushingCritical = false; }
    }
    if (flushCriticalTimers) {
        const originalAdvance = setup.GameTime.advance;
        setup.GameTime.advance = function(...args) {
            const result = originalAdvance.apply(this,args);
            flushCritical();
            return result;
        };
    }
    const explorer = socialStyle === 'explorateur-fidele'
        ? createExplorateurFidele({seed: `${cohortLabel}:${runIndex}`}) : null;
    const paidTravelMode = Boolean(explorer) || process.argv.includes('--paid-travel');
    let travelChargedMinutes = 0;
    function relocate(destination) {
        const from = Number(setup.WorldState.locationId());
        const to = Number(destination);
        const travelMinutes = paidTravelMode && from !== to ? setup.World.travelMinutes(from, to) : 0;
        let travelSerial = null;
        if (paidTravelMode && from !== to) {
            // Match World.travel's clock, routing metadata and destination
            // passage, while skipping only Engine.play (not available in Node).
            travelSerial = setup.WorldState.nextTravelSerial();
            setup.WorldState.setTravelContext({serial: travelSerial,
                fromId: from, toId: to, changed: true});
        }
        setup.World.arrive(to);
        if (travelMinutes > 0 && !setup.Survival.ensure().dead) {
            setup.GameTime.advance(travelMinutes,
                {source: 'travel', fromId: from, toId: to, travelSerial});
            travelChargedMinutes += travelMinutes;
            explorer?.travel(travelMinutes);
        }
        if (paidTravelMode) State.passage = setup.World.location(to).passage;
    }
    const authoredScenes=[];const contextualAudit={opportunities:0,selected:0,livingSelected:0,nonLivingIgnored:0,errors:[]};
    const storyBot=narrativeBot(setup,State,context,{policy:PERSONAS[socialStyle].conversationPolicy,includeYouth:true,seed:cohortLabel,
        onConversation: details => explorer?.observe(details),
        onLivingLaunch:({storyId,personId})=>{
          const C=setup.LivingConnections246,L=setup.LivingStories;
          const person=L.person(personId),thread=L.thread(storyId);
          if(!C?.eligibleNext(person,thread))return false;
          const ctx=C.context(),stage=L.prepare(storyId,ctx);
          const state=setup.ContextEvents.ensure();
          if(!stage || stage.stageId!==thread.stage || state.activeEvent || state.pendingEvent || state.resolving)return false;
          const instance=Object.assign({instanceId:setup.RNG.id('context-event'),
            eventId:`living_${L.ONGOING_FAMILY}`,family:`living_${L.ONGOING_FAMILY}`,
            createdAt:setup.WorldState.clock(),context:ctx},stage);
          state.pendingEvent=instance;
          if(!setup.ContextEvents.openPending())return false;
          return playAuthoredChoice(instance,'conversation');
        }});
    function playAuthoredChoice(ev,origin){
      const story=setup.LivingStories.STORIES[ev.storyId],stage=story?.stages?.[ev.stageId];
      const thread=setup.LivingStories.thread(ev.storyId);
      const choices=(stage?.choices||[]).filter(c=>(!c.hidden||setup.LivingStories.meets(c.requires,thread))&&setup.LivingStories.allowed(c,thread));
      if(!choices.length){contextualAudit.errors.push({day:setup.WorldState.currentDay(),error:'no allowed choice',story:ev.storyId,stage:ev.stageId});setup.ContextEvents.finish(ev,'no_affordable_choice');return false;}
      // Deterministic choice from actual enabled alternatives.
      const choice=choices[(Number(setup.WorldState.currentDay())+authoredScenes.length)%choices.length];
      const res=setup.LivingStories.choose(ev,choice.id);
      if(!res){contextualAudit.errors.push({day:setup.WorldState.currentDay(),error:'choice failed',story:ev.storyId,stage:ev.stageId});return false;}
      authoredScenes.push({day:setup.WorldState.currentDay(),storyId:ev.storyId,stageId:ev.stageId,choice:choice.id,origin,closed:!res.details?.next});
      return true;
    }
    function contextOpportunity(source){
      const loc=setup.WorldState.locationId();
      State.passage=setup.World.locations?.[loc]?.passage || 'BastionCentralSquare';
      const ctx={source,passage:State.passage,locationId:loc,elapsedMinutes:15,completed:true};
      if(!setup.ContextEvents.canCheck(ctx))return;
      contextualAudit.opportunities++;
      const ev=setup.ContextEvents.checkNow(ctx);
      if(!ev)return;
      contextualAudit.selected++;
      try{
        if(!setup.ContextEvents.openPending())return;
        if(!String(ev.eventId).startsWith('living_')){
           contextualAudit.nonLivingIgnored++;
           setup.ContextEvents.finish(ev,'not_pursued');return;
        }
        contextualAudit.livingSelected++;
        playAuthoredChoice(ev,'context');
      }catch(err){contextualAudit.errors.push({day:setup.WorldState.currentDay(),error:String(err.stack||err).slice(0,1200)});throw err;}
    }
    let benchmarkTick=0,previousBenchmarkDay=0;
    const benchmarkTimeline=[];
    function benchmarkSnapshot(){
      const day=setup.WorldState.currentDay();
      if(day===previousBenchmarkDay || day%10!==0)return;
      previousBenchmarkDay=day;
      benchmarkTimeline.push({day,health:setup.PlayerState.health(),hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue(),tokens:setup.Economy.tokens(),shifts:stats.shifts,conversations:storyBot.summary().conversations,chapters:storyBot.summary().deliveredStoryRecords.length,authoredScenes:authoredScenes.length});
      if(day%progressStep===0)console.error('BENCHMARK_PROGRESS',difficulty,socialStyle,cohortLabel,day+'/'+days,'shifts='+stats.shifts,'talks='+storyBot.summary().conversations,'health='+setup.PlayerState.health(),'elapsedMs='+Math.round(performance.now()-started));
    }

    const startingCharacter = setup.CharacterCreation.ensureCharacter();
    const startingSkillLevels = {};
    for (const skill of setup.CharacterCreation.data.skills) {
        startingSkillLevels[skill.id] = setup.CharacterCreation.skillValue(skill.id);
    }

    const stats = {
        days,
        difficulty,
        profile,
        run: runIndex,
        simulationSeed,
        startingTokens: setup.Economy.tokens(),
        startingCharacter: {
            age: Number(startingCharacter.age) || 0,
            sex: startingCharacter.sex || "",
            occupation: startingCharacter.occupation || "",
            background: startingCharacter.background || "",
            publicBackground: startingCharacter.publicBackground || "",
            traits: Array.isArray(startingCharacter.traits) ? [...startingCharacter.traits] : [],
            ageBurdens: Array.isArray(startingCharacter.ageBurdens) ? [...startingCharacter.ageBurdens] : [],
            traitPointsRemaining: setup.CharacterCreation.traitPointsRemaining(),
            skillPointsRemaining: setup.CharacterCreation.skillPointsRemaining(),
            skillLevels: startingSkillLevels,
            creationComplete: Boolean(startingCharacter.creationComplete)
        },
        purchases: { foodRation: 0, waterFlask: 0, meals: 0, books: 0 },
        shifts: 0,
        promotions: 0,
        trainingSessions: 0,
        readingHours: 0,
        socialActions: 0,
        collapses: 0,
        deaths: 0,
        end: null
    };

    let seededCaseId=null;
    let seededCaseDetails=null;
    const policyBot = requestedPolicy ? createNarrativePolicyBot(setup, requestedPolicy,
        {cooperativeWitness:seededCase,seededCaseId:()=>seededCaseId}) : null;
    function installControlledCase(day) {
        if (!seededCase || seededCaseId || day<2) return;
        const population=setup.NPCState.population();
        let found=null;
        for (const holder of population) {
            if (!setup.NPCLife.adult(holder) || Number(holder.workLocation)!==6) continue;
            for (const link of setup.NPCAutonomy.links(holder)) {
                const victim=setup.NPCState.personById(link.targetId);
                if (victim && setup.PowerLevers.sources(holder,victim,day).some(x=>x.type==='professional')) {
                    found={holder,victim,link};break;
                }
            }
            if(found)break;
        }
        if (!found) throw Error('Controlled comparison requires an existing professional adult pair at the workshops');
        const prev=setup.NPCAutonomy.random;
        let record;
        try {
            // The test starts with one verified-to-exist social incident.
            // We force only its publicity, not a particular final judgment.
            setup.NPCAutonomy.random=()=>0;
            record=setup.NPCAutonomy.perform({actor:found.holder,target:found.victim,
                kind:'wagePressure',leverage:'professional',amount:0,link:found.link},day);
        } finally {setup.NPCAutonomy.random=prev;}
        if(!record) throw Error('Controlled wage pressure could not be recorded');
        const published=setup.Rumours.activePublishedFacts().find(fact=>fact.id==='social:'+record.id);
        if(!published) throw Error('Controlled incident was not published for street discovery');
        seededCaseId=record.id;
        seededCaseDetails={eventId:record.id,holderId:found.holder.id,victimId:found.victim.id,
            locationId:found.holder.workLocation,day};
    }
    const startBytes = JSON.stringify(State.variables).length;
    const stateSamples = [{ day: setup.WorldState.currentDay(), bytes: startBytes }];
    const started = performance.now();
    let lastSampleDay = 0;
    let ownedBook = null;
    const startMinute = absoluteMinute(setup);
    const endMinute = startMinute + days * 1440;

    let lastRecoveryDay = 0;
    while (absoluteMinute(setup) < endMinute) {
        const currentSampleDay = setup.WorldState.currentDay();
        if (requestedPolicy && currentSampleDay !== lastSampleDay && currentSampleDay % 10 === 0) {
            lastSampleDay = currentSampleDay;
            stateSamples.push({ day: currentSampleDay, bytes: JSON.stringify(State.variables).length });
        }
        flushCritical();
        const survival = setup.Survival.ensure();
        if (survival.dead || survival.expelled) {
            if (survival.dead) stats.deaths += 1;
            break;
        }
        stats.collapses = Math.max(stats.collapses, Number(survival.rescuesUsed) || 0);
        benchmarkSnapshot();

        /* Morning maintenance uses the communal meal when practical before
           buying more expensive portable food reserves at the market. */
        if (profile === "newcomer") eatCommunalMealIfUseful(setup, stats, relocate);
        useSupplies(setup);
        buyEssentials(setup, stats, relocate);
        contextOpportunity('smallAction');
        installControlledCase(setup.WorldState.currentDay());
        if (policyBot) policyBot.step();
        useSupplies(setup);

        /* Work the real Central Square career, but use a minimally sensible
           survivor strategy: one recovery day per week and no heavy shift when
           already exhausted or badly hurt. This makes 60/100-day runs useful
           instead of intentionally marching every profile into collapse. */
        relocate(4);
        const market = ensureMarketCareer(setup, profile);
        const currentDay = setup.WorldState.currentDay();
        const recoveryDay = currentDay % 7 === 0 && currentDay !== lastRecoveryDay;
        const shiftFatigueLimit = profile === "newcomer" ? 40 : 58;
        const fitForShift = setup.PlayerState.fatigue() < shiftFatigueLimit && setup.PlayerState.health() > 65;
        if (!recoveryDay && fitForShift
            && setup.CentralSquare.canFitBeforeClose(setup.CentralSquare.MARKET_GRADES[market.state.marketCareer.grade].duration)) {
            const shiftsBefore = Number(market.state.marketCareer.shifts) || 0;
            setup.CentralSquare.workMarketShift(true);
            const shiftsAfter = Number(setup.CentralSquare.ensure().marketCareer.shifts) || 0;
            stats.shifts += Math.max(0, shiftsAfter - shiftsBefore);
            if (maybePromote(setup)) stats.promotions += 1;
        } else if (profile === "newcomer" && (recoveryDay || !fitForShift)) {
            if (recoveryDay) lastRecoveryDay = currentDay;
            recoverUntilNextMorning(setup, relocate);
            continue;
        } else if (profile === "established" && setup.PlayerState.fatigue() >= 45) {
            /* Preserve the historical established reference strategy so balance
               comparisons are not rewritten merely by improving the newcomer bot. */
            relocate(10);
            setup.Housing.rest(8);
            useSupplies(setup);
            if (!setup.Survival.ensure().dead) {
                const wakeMinute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
                if (wakeMinute < 7 * 60) setup.GameTime.advance((7 * 60) - wakeMinute);
            }
            continue;
        }

        /* A hard shift can leave the character too exhausted for optional
           social/training activity. The newcomer uses the safer recovery helper;
           established reference runs retain their historical routine. */
        const postShiftFatigueLimit = profile === "newcomer" ? 45 : 68;
        if (setup.PlayerState.fatigue() >= postShiftFatigueLimit || setup.PlayerState.health() <= 55) {
            if (profile === "newcomer") {
                recoverUntilNextMorning(setup, relocate);
            } else {
                relocate(10);
                useSupplies(setup);
                setup.Housing.rest(8);
                useSupplies(setup);
                if (!setup.Survival.ensure().dead) {
                    const wakeMinute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
                    if (wakeMinute < 7 * 60) setup.GameTime.advance((7 * 60) - wakeMinute);
                }
            }
            continue;
        }

        // Meet actual, currently visible residents, both younger and older, and hear lines through real providers.
        try {
          let visitPlan=null;
          if (explorer) {
              // No consultation of present NPCs, hidden schedules or next story stages
              // happens while choosing a district: only prior player observations.
              visitPlan=explorer.choose(currentDay);
              relocate(visitPlan.destination);
          } else {
              relocate(DESTINATIONS(socialStyle,currentDay));
          }
          const allowedVisits=currentDay%Number(PERSONAS[socialStyle].everyNDays||1)===0;
          const met=storyBot.visit(allowedVisits?Number(PERSONAS[socialStyle].maxConversations||0):0,
              {preferPersonIds:visitPlan?.targetId?[visitPlan.targetId]:[]});
          if (explorer) explorer.afterVisit(visitPlan,met);
          contextOpportunity('smallAction');
        }catch(err){contextualAudit.errors.push({day:currentDay,error:'social:'+String(err.stack||err).slice(0,1000)});}

        /* Maintain one real persistent relationship in addition to work effects,
           but do not force social activity while the player is near collapse. */
        const optionalFatigueLimit = profile === "newcomer" ? 45 : 72;
        if (supervisor && supervisor.alive && setup.PlayerState.fatigue() < optionalFatigueLimit && setup.PlayerState.health() > 55) {
            setup.SocialActions.resolveAction(supervisor, "friendlyGesture");
            setup.GameTime.advance(30);
            stats.socialActions += 1;
        }

        useSupplies(setup);

        /* Buy one useful Council copy when affordable, then actually read that
           owned copy away from the Council on later days. */
        if (!ownedBook) {
            const candidate = chooseBook(setup);
            if (candidate && setup.Economy.tokens() >= candidate.price + 20 && setup.Learning.buyBook(candidate.id)) {
                ownedBook = candidate.id;
                stats.purchases.books += 1;
            }
        }
        if (ownedBook && !setup.Learning.bookProgress(ownedBook).complete && setup.PlayerState.fatigue() < (profile === "newcomer" ? 45 : 62) && setup.PlayerState.health() > 60) {
            if (setup.Learning.readOwnedBook(ownedBook, 60)) stats.readingHours += 1;
        }

        /* Occasional physical training competes with money, time and fatigue. */
        if (setup.WorldState.currentDay() % 5 === 0
            && setup.PlayerState.fatigue() < (profile === "newcomer" ? 40 : 62)
            && setup.Economy.tokens() >= setup.Learning.trainingFee() + (profile === "newcomer" ? 30 : 20)) {
            if (setup.Learning.train("combat")) stats.trainingSessions += 1;
        }

        useSupplies(setup);

        /* A newcomer has no reason to loiter until the fixed bedtime when the
           fatigue meter is already warning that another collapse is plausible. */
        if (profile === "newcomer" && setup.PlayerState.fatigue() >= 45) {
            recoverUntilNextMorning(setup, relocate);
            continue;
        }

        /* Go home and sleep; if the routine ends early, waiting itself consumes
           food/water/fatigue through the real survival time-step. */
        relocate(10);
        const clock = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
        if (clock < 21 * 60) setup.GameTime.advance((21 * 60) - clock);
        useSupplies(setup);
        setup.Housing.rest(8);
        useSupplies(setup);
        if (!setup.Survival.ensure().dead && setup.PlayerState.fatigue() > 24) {
            setup.Housing.rest(2);
            useSupplies(setup);
        }
        if (!setup.Survival.ensure().dead) {
            const wakeMinute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
            /* Meals, drinking or an interrupted sleep can move a wake-up a few
               minutes past 07:00. Never interpret 07:15/07:30 as a request to
               stay awake until 07:00 the following day; resume from the real
               morning time instead. */
            if (wakeMinute < 7 * 60) setup.GameTime.advance((7 * 60) - wakeMinute);
        }
    }

    const dayAtEnd=setup.WorldState.currentDay();
    const storySummary=storyBot.summary();
    stats.benchmark300={kind:'full-survival-node+real-conversation-provider-render, not 300 days of DOM clicks',cohort:cohortLabel,socialStyle,
      durationMinutes:Math.max(0,absoluteMinute(setup)-startMinute),daysSurvived:Math.min(days,Math.max(0,(absoluteMinute(setup)-startMinute)/1440)),
      died:Boolean(setup.Survival.ensure().dead),expelled:Boolean(setup.Survival.ensure().expelled),
      pendingCollapse:Boolean(setup.Survival.ensure().pendingCollapse),
      rescueCount:Number(setup.Survival.ensure().rescuesUsed||0),endDay:dayAtEnd,
      narrative:{conversations:storySummary.conversations,attempts:storySummary.attempts,refused:storySummary.denied,privateConfidences:storySummary.privateConfidences,biographyEpisodes:storySummary.biographyEpisodes,
       storyCrossings:storySummary.storyCrossings,spontaneous:storySummary.spontaneous,dialogueErrors:storySummary.errors,
       socialActionsOffered:storySummary.socialActionsOffered, socialActionsAttempted:storySummary.socialActionsAttempted,
       socialActionsRendered:storySummary.socialActionsRendered, socialKnownFacts:storySummary.socialKnownFacts,
       newSocialThreads:storySummary.newSocialThreads, socialFollowupChapters:storySummary.socialFollowupChapters,
       socialByType:storySummary.socialByType,
       deliveredStoryRecords:storySummary.deliveredStoryRecords,renderedNarrativeScenes:storySummary.visibleStories.length,
       distinctNarrators:Object.keys(storySummary.speakers).length,topicCounts:storySummary.topicCounts},
      contextual:contextualAudit,authoredScenes,explorer:explorer?.summary()||null,
      travel:{charged:paidTravelMode,minutes:travelChargedMinutes},benchmarkTimeline,elapsedMs:Math.round(performance.now()-started)};
    const relation = supervisor && supervisor.playerRelation ? supervisor.playerRelation : {};
    const character = setup.CharacterCreation.ensureCharacter();
    const skillLevels = {};
    const skillXp = {};
    for (const skill of setup.CharacterCreation.data.skills) {
        skillLevels[skill.id] = setup.CharacterCreation.skillValue(skill.id);
        skillXp[skill.id] = setup.Learning.experience(skill.id);
    }
    const expeditionState = setup.ExpeditionYard.ensure({ skipRelics: true });
    const expeditionEntries = expeditionState.expeditionCalendar.expeditions || [];
    let invalidCrewAssignments = 0;
    for (const entry of expeditionEntries) {
        const ids = Array.isArray(entry.crewIds) ? entry.crewIds : [];
        if (ids.length !== new Set(ids).size || ids.length + (entry.playerEnrolled ? 1 : 0) > Number(entry.maxCrew || 0)) invalidCrewAssignments += 1;
        for (const personId of ids) {
            const person = setup.ExpeditionYard.entryPerson(personId);
            // Completed/lost expeditions preserve their real historical crews,
            // including residents who have died or been taken since departure.
            if (["scheduled", "inProgress", "playerActive"].includes(entry.status)
                && !setup.ExpeditionYard.isAdultCrewCandidate(person)) invalidCrewAssignments += 1;
        }
    }

    if (policyBot) {
        const finalBytes = JSON.stringify(State.variables).length;
        stateSamples.push({ day: setup.WorldState.currentDay(), bytes: finalBytes });
        stats.narrativeAudit = { ...policyBot.summary(), seededCase:seededCaseDetails,
            controlledWitness:seededCase, worldResidents: setup.NPCState.population().length,
            elapsedMs: Math.round(performance.now() - started), stateSamples,
            growthPercent: Math.round((finalBytes / startBytes - 1) * 10000) / 100 };
        policyBot.restore();
    }
    stats.end = {
        day: setup.WorldState.currentDay(),
        tokens: setup.Economy.tokens(),
        supplies: {
            foodRations: setup.Economy.supply("foodRations"),
            waterFlasks: setup.Economy.supply("waterFlasks")
        },
        needs: needs(setup),
        injuries: Array.isArray(setup.PlayerState.injuries()) ? setup.PlayerState.injuries().length : 0,
        career: {
            grade: setup.CentralSquare.ensure().marketCareer.grade,
            shifts: setup.CentralSquare.ensure().marketCareer.shifts,
            standing: setup.CentralSquare.ensure().marketCareer.standing
        },
        relation: {
            familiarity: Number(relation.familiarity) || 0,
            affinity: Number(relation.affinity) || 0,
            trust: Number(relation.trust) || 0,
            respect: Number(relation.respect) || 0,
            resentment: Number(relation.resentment) || 0
        },
        ownedBooks: setup.Learning.ownedBookIds().length,
        expeditions: {
            scheduled: expeditionEntries.filter(entry => entry.status === "scheduled").length,
            active: expeditionEntries.filter(entry => ["inProgress", "playerActive"].includes(entry.status)).length,
            reports: expeditionState.expeditionReports.length,
            invalidCrewAssignments
        },
        skillLevels,
        skillXp,
        learningStateKeys: Object.keys(character.learning || {}).sort()
    };
    return stats;
}

const results = [];
for (const days of daySets) {
    for (const difficulty of difficulties) {
        for (const profile of profiles) {
            for (let runIndex = 1; runIndex <= runs; runIndex += 1) {
                results.push(simulate(days, difficulty, profile, runIndex));
            }
        }
    }
}

for (const result of results) validateSimulationResult(result);
if (maxDeathRate !== null) validateSimulationMortality(results, { maxDeathRate });
const summary = summarizeSimulationResults(results);

const outputDoc={
    simulatorVersion: flushCriticalTimers ? "survival-narrative-300d-v3-flushcritical-060" : "survival-narrative-300d-v2-unified-060",
    gameVersion: results[0]?.end ? createRuntime(bundle).setup.GAME_VERSION : null,
    generatedAt: new Date().toISOString(),
    parameters: { daySets, difficulties, profiles, socialStyle,
       flushCriticalTimers, paidTravel:process.argv.includes('--paid-travel') || socialStyle==='explorateur-fidele', runs, maxDeathRate, socialPolicy: requestedPolicy || null, cohort: cohort || null, seededCase },
    summary,
    ...(summaryOnly ? {} : { results })
};
const encoded=JSON.stringify(outputDoc,null,2)+'\n';
if(outFile) fs.writeFileSync(outFile,encoded);else console.log(encoded);
/* This file is a standalone CLI. Some exercised game paths may leave benign
   zero-delay UI timers pending in the Node fixture; results are complete once
   the validated JSON has been emitted, so terminate the harness explicitly. */
process.exit(0);
