#!/usr/bin/env node
import { prepareForShift, useSupplies, buyEssentials } from "./career-shift-safety.mjs";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
void HERE;
const validation = loadAndValidateManifest();
const bundle = createBundle(validation);

function argument(name, fallback = null) {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 && process.argv[index + 1] !== undefined ? process.argv[index + 1] : fallback;
}

const days = Math.max(1, Number(argument("days", 50)) || 50);
const runs = Math.max(1, Math.min(100, Number(argument("runs", 1)) || 1));
const requestedDifficulty = argument("difficulty");
const traceFile = argument("trace-file");
const difficulties = requestedDifficulty ? requestedDifficulty.split(",").map(value => value.trim()).filter(Boolean) : ["hard", "impossible"];
const validDifficulties = new Set(["easy", "medium", "hard", "impossible"]);
if (difficulties.some(id => !validDifficulties.has(id))) {
    console.error("difficulty must be easy, medium, hard or impossible");
    process.exit(2);
}
const requestedProfile = argument("profile");
const seedSuffix = argument("seed", "");
const developmentMode = String(argument("development", "smart") || "smart").toLowerCase();
if (!["smart", "none"].includes(developmentMode)) {
    console.error("development must be smart or none");
    process.exit(2);
}
const snapshotDays = [1, 10, 30, 60, 100].filter(day => day <= days);

const PROFILES = [
    { id: "market-drifter", label: "Market laborer", career: "market", age: 38, occupation: "drifter", background: "underclass", musculature: "powerful", bodyMass: "average", ageBurdens: ["poorEyesight"], priorities: ["strength", "endurance", "commerce", "instinct", "appraisal"] },
    { id: "forge-blacksmith", label: "Forge", career: "forge", age: 31, occupation: "blacksmith", background: "formerBurner", musculature: "powerful", bodyMass: "average", priorities: ["strength", "metalworking", "fireHandling", "mechanics", "endurance"] },
    { id: "repair-scavenger", label: "Repair workshop", career: "repair", age: 30, occupation: "scavenger", background: "underclass", musculature: "developed", bodyMass: "average", coreMax: 4, priorities: ["scavenging", "commerce", "mechanics", "metalworking", "agility"] },
    { id: "insect-keeper", label: "Insect Works", career: "insect", age: 28, occupation: "insectKeeper", background: "beyondWalls", musculature: "developed", bodyMass: "average", priorities: ["trapping", "endurance", "preservation", "cooking", "observation"] },
    { id: "press-harvester", label: "Mycelium Press", career: "press", age: 30, occupation: "myceliumHarvester", background: "formerBurner", musculature: "powerful", bodyMass: "average", traits: ["tough"], priorities: ["strength", "endurance", "mycology", "fireHandling", "preservation"] },
    { id: "cutter-drifter", label: "Ronde Cutter", career: "cutter", age: 30, occupation: "drifter", background: "beyondWalls", musculature: "developed", bodyMass: "slim", coreMax: 3, priorities: ["endurance", "preservation", "agility", "mycology", "willpower"] },
    { id: "restaurant-kitchen", label: "Communal Kitchen", career: "kitchen", age: 30, occupation: "cookPreserver", background: "underclass", musculature: "developed", bodyMass: "average", priorities: ["endurance", "cooking", "agility", "fireHandling", "preservation"] },
    { id: "infirmary-medic", label: "Infirmary Care", career: "care", age: 30, occupation: "medic", background: "formerCaptive", musculature: "developed", bodyMass: "average", priorities: ["medicine", "endurance", "composure", "strength", "observation"] },
    { id: "pharmacy-medic", label: "Infirmary Pharmacy", career: "pharmacy", age: 30, occupation: "medic", background: "anotherBastion", musculature: "light", bodyMass: "average", priorities: ["pharmacology", "observation", "medicine", "appraisal", "reasoning"] },
    { id: "restaurant-stores", label: "Restaurant Stores", career: "stores", age: 38, occupation: "drifter", background: "underclass", musculature: "powerful", bodyMass: "average", ageBurdens: ["poorEyesight"], coreCount: 3, coreMax: 3, priorities: ["strength", "endurance", "agility", "preservation", "cooking", "scavenging"] },
    { id: "guard-veteran", label: "Guard", career: "guard", age: 30, occupation: "guard", background: "bandit", musculature: "developed", bodyMass: "average", priorities: ["combat", "endurance", "composure", "survival", "willpower"] },
    { id: "mismatch-preacher-market", label: "Mismatched market control", career: "market", age: 30, occupation: "preacher", background: "circleMember", musculature: "light", bodyMass: "average", mismatch: true, priorities: ["oratory", "persuasion", "empathy", "composure", "reasoning"] }
];
const profiles = requestedProfile ? PROFILES.filter(profile => profile.id === requestedProfile) : PROFILES;
if (!profiles.length) {
    console.error(`unknown profile: ${requestedProfile}`);
    process.exit(2);
}

function skillSnapshot(setup) {
    const result = {};
    for (const skill of setup.CharacterCreation.data.skills) result[skill.id] = setup.CharacterCreation.skillValue(skill.id);
    return result;
}

function buildCharacter(setup, profile) {
    const character = setup.CharacterCreation.ensureCharacter();
    Object.assign(character, {
        name: profile.label,
        nameIsReal: true,
        creationMode: "manual",
        age: profile.age,
        sex: "female",
        occupation: profile.occupation,
        background: profile.background,
        publicBackground: profile.background,
        secretAllegiance: "",
        musculature: profile.musculature,
        bodyMass: profile.bodyMass,
        traits: [...new Set([...(profile.traits || []), ...(profile.ageBurdens || [])])],
        ageBurdens: [...(profile.ageBurdens || [])],
        skillAllocations: {},
        skillAdvances: {},
        skillExperience: {},
        learning: {},
        medicalCleared: true,
        interrogationComplete: true,
        creationComplete: true
    });
    setup.CharacterCreation.normalizeAgeBurdens(character);
    const requiredBurdens = setup.CharacterCreation.ageBurdenRequirement(character.age);
    if (character.ageBurdens.length !== requiredBurdens) throw new Error(`${profile.id}: illegal age burden count ${character.ageBurdens.length}/${requiredBurdens}`);

    const priorities = profile.priorities || [];
    const coreCount = Math.max(1, Math.min(priorities.length, Number(profile.coreCount) || 2));
    const core = priorities.slice(0, coreCount);
    /* A human building for a career usually creates a balanced foundation in
       the two skills the entry job leans on most, then specializes those skills
       before spending leftovers on supporting competencies.  Round-robin each
       target so a ten-point Drifter can legally reach 5/5 rather than 5/1. */
    const coreMax = Math.max(1, Math.min(5, Number(profile.coreMax) || 5));
    for (const target of [2, 3, 4, 5].filter(value => value <= coreMax)) {
        let progressed = true;
        while (setup.CharacterCreation.skillPointsRemaining() > 0 && progressed) {
            progressed = false;
            for (const id of core) {
                if (setup.CharacterCreation.skillPointsRemaining() <= 0) break;
                if (setup.CharacterCreation.skillValue(id) < target
                    && setup.CharacterCreation.skillValue(id) < setup.CharacterCreation.skillCap(id)
                    && setup.CharacterCreation.addSkillPoint(id)) progressed = true;
            }
        }
    }
    const support = priorities.slice(coreCount);
    for (const target of [1, 2, 3, 4, 5]) {
        let progressed = true;
        while (setup.CharacterCreation.skillPointsRemaining() > 0 && progressed) {
            progressed = false;
            for (const id of support) {
                if (setup.CharacterCreation.skillPointsRemaining() <= 0) break;
                if (setup.CharacterCreation.skillValue(id) < target
                    && setup.CharacterCreation.skillValue(id) < setup.CharacterCreation.skillCap(id)
                    && setup.CharacterCreation.addSkillPoint(id)) progressed = true;
            }
        }
    }
    let safety = 0;
    while (setup.CharacterCreation.skillPointsRemaining() > 0 && safety < 500) {
        const available = setup.CharacterCreation.data.skills.filter(skill => setup.CharacterCreation.skillValue(skill.id) < setup.CharacterCreation.skillCap(skill.id));
        if (!available.length) break;
        const preferred = available.find(skill => priorities.includes(skill.id)) || available[0];
        if (!setup.CharacterCreation.addSkillPoint(preferred.id)) break;
        safety += 1;
    }
    if (setup.CharacterCreation.skillPointsRemaining() !== 0) throw new Error(`${profile.id}: ${setup.CharacterCreation.skillPointsRemaining()} skill points left`);
    return character;
}

function installHeadlessCareerChoices(setup) {
    if (setup.Work && typeof setup.Work.open === "function") setup.Work.open = () => null;
    /* This audit isolates player survival, wages, career outcomes, promotions and
       direct work relationships.  A full 50-day NPC population simulation is a
       separate long-run concern and becomes super-linear as social histories grow;
       freeze autonomous NPC movement/initiatives while keeping the real people,
       supervisors and work relation objects available to the career systems. */
    if (setup.NPC && typeof setup.NPC.advance === "function") setup.NPC.advance = () => null;
    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.unregister === "function") {
        ["romanceDates", "npcPersonalEconomy", "drugs", "patientRootAutonomy", "burnerEconomy", "expeditionYard"].forEach(id => setup.WorldTimeHooks.unregister(id));
    }
    if (!setup.Survival || typeof setup.Survival.confirmRiskyActivity !== "function") return;
    setup.Survival.confirmRiskyActivity = function (minutes, options, continueAction) {
        if (setup.Survival.hasPlayerTrait("fearOfFire") && setup.Survival.isFireRelatedActivity(options)) return true;
        const reasons = setup.Survival.needsActivityWarning(minutes, options);
        if (reasons.length > 0) {
            if (typeof continueAction === "function") continueAction();
            return true;
        }
        return false;
    };
}

function careerAdapter(setup, id) {
    if (id === "market") return {
        locationId: setup.CentralSquare.LOCATION_ID,
        init() {
            const state = setup.CentralSquare.ensure();
            setup.CentralSquare.hireCareer("market", setup.CentralSquare.marketSupervisor(), { silentResult: true });
            return state.marketCareer;
        },
        career: () => setup.CentralSquare.ensure().marketCareer,
        supervisor: () => setup.CentralSquare.marketSupervisor(),
        skills: () => {
            const career = setup.CentralSquare.ensure().marketCareer;
            return (setup.CentralSquare.MARKET_GRADES[Number(career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const career = setup.CentralSquare.ensure().marketCareer;
            const pending = career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((setup.CentralSquare.MARKET_GRADES[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const career = setup.CentralSquare.ensure().marketCareer;
            const grade = setup.CentralSquare.MARKET_GRADES[Number(career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { ...(grade.activity || {}), skills: grade.skills || [] } };
        },
        work: () => setup.CentralSquare.workMarketShift(true),
        promote() {
            const career = setup.CentralSquare.ensure().marketCareer;
            if (career.pendingPromotion === null || career.pendingPromotion === undefined) return false;
            return Boolean(setup.CentralSquare.acceptPromotion ? setup.CentralSquare.acceptPromotion("market") : false);
        }
    };
    if (["forge", "repair"].includes(id)) return {
        locationId: setup.Workshops.LOCATION_ID,
        init() { if (!setup.Workshops.applyCareer(id)) throw new Error(`${id}: hiring failed`); return setup.Workshops.careerData(id).career; },
        career: () => setup.Workshops.careerData(id).career,
        supervisor: () => setup.Workshops.supervisor(id),
        skills: () => {
            const data = setup.Workshops.careerData(id);
            return (data.grades[Number(data.career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const data = setup.Workshops.careerData(id);
            const pending = data.career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((data.grades[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const data = setup.Workshops.careerData(id);
            const grade = data.grades[Number(data.career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { ...(grade.activity || {}), skills: grade.skills || [] } };
        },
        work: () => setup.Workshops.workShift(id, true),
        promote() { const c = setup.Workshops.careerData(id).career; return c.pendingPromotion !== null ? Boolean(setup.Workshops.acceptPromotion(id)) : false; }
    };
    if (["press", "cutter"].includes(id)) return {
        locationId: setup.MyceliumWorks.LOCATION_ID,
        init() { if (!setup.MyceliumWorks.applyCareer(id)) throw new Error(`${id}: hiring failed`); return setup.MyceliumWorks.careerData(id).career; },
        career: () => setup.MyceliumWorks.careerData(id).career,
        supervisor: () => setup.MyceliumWorks.supervisor(id),
        skills: () => {
            const data = setup.MyceliumWorks.careerData(id);
            return (data.grades[Number(data.career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const data = setup.MyceliumWorks.careerData(id);
            const pending = data.career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((data.grades[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const data = setup.MyceliumWorks.careerData(id);
            const grade = data.grades[Number(data.career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { ...(grade.activity || {}), skills: grade.skills || [] } };
        },
        work: () => setup.MyceliumWorks.workShift(id, true),
        promote() { const c = setup.MyceliumWorks.careerData(id).career; return c.pendingPromotion !== null ? Boolean(setup.MyceliumWorks.acceptPromotion(id)) : false; }
    };
    if (id === "insect") return {
        locationId: setup.InsectWorks.LOCATION_ID,
        init() {
            const state = setup.InsectWorks.ensure();
            state.career.grade = 0; state.career.standing = 2; state.career.shifts = 0; state.career.pendingPromotion = null;
            setup.InsectWorks.assignCareerPeople(state); setup.InsectWorks.syncEmployment(state);
            return state.career;
        },
        career: () => setup.InsectWorks.ensure().career,
        supervisor: () => setup.InsectWorks.supervisor(),
        skills: () => {
            const career = setup.InsectWorks.ensure().career;
            return (setup.InsectWorks.CAREER_GRADES[Number(career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const career = setup.InsectWorks.ensure().career;
            const pending = career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((setup.InsectWorks.CAREER_GRADES[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const career = setup.InsectWorks.ensure().career;
            const grade = setup.InsectWorks.CAREER_GRADES[Number(career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { intensity: Number(career.grade) >= 2 ? "moderate" : "light", heat: "warm", skills: grade.skills || [] } };
        },
        work: () => setup.InsectWorks.workShift(),
        promote() { const c = setup.InsectWorks.ensure().career; if (c.pendingPromotion === null) return false; setup.InsectWorks.acceptPromotion(); return true; }
    };
    if (["kitchen", "stores"].includes(id)) return {
        locationId: setup.CommunalRestaurant.LOCATION_ID,
        init() {
            const state = setup.CommunalRestaurant.ensure();
            setup.CommunalRestaurant.assignCareerPeople(state);
            const data = setup.CommunalRestaurant.careerData(id, state);
            data.career.grade = 0;
            data.career.standing = 2;
            data.career.shifts = 0;
            data.career.pendingPromotion = null;
            const supervisor = setup.CommunalRestaurant.supervisor(id, state);
            data.career.supervisorId = supervisor ? supervisor.id : null;
            state.activeCareer = id;
            if (supervisor) setup.CommunalRestaurant.changeRelation(supervisor, { familiarity: 5, trust: 2, respect: 2 });
            setup.CommunalRestaurant.syncEmployment(state);
            return data.career;
        },
        career: () => setup.CommunalRestaurant.careerData(id).career,
        supervisor: () => setup.CommunalRestaurant.supervisor(id),
        skills: () => {
            const data = setup.CommunalRestaurant.careerData(id);
            return (data.grades[Number(data.career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const data = setup.CommunalRestaurant.careerData(id);
            const pending = data.career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((data.grades[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const data = setup.CommunalRestaurant.careerData(id);
            const grade = data.grades[Number(data.career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { ...(grade.activity || {}), skills: grade.skills || [] } };
        },
        work: () => setup.CommunalRestaurant.workShift(id),
        promote() { const c = setup.CommunalRestaurant.careerData(id).career; return c.pendingPromotion !== null ? Boolean(setup.CommunalRestaurant.acceptPromotion(id)) : false; }
    };
    if (["care", "pharmacy"].includes(id)) return {
        locationId: setup.InfirmaryDistrict.LOCATION_ID,
        init() {
            const state = setup.InfirmaryDistrict.ensure();
            setup.InfirmaryDistrict.assignCareerPeople(state);
            const recruiter = setup.InfirmaryDistrict.supervisor(id, state);
            state.pendingRecruitment = { type: id, recruiterId: recruiter ? recruiter.id : null, jobId: "audit", day: setup.WorldState.currentDay() };
            if (!setup.InfirmaryDistrict.acceptRecruitment(id)) throw new Error(`${id}: hiring failed`);
            return setup.InfirmaryDistrict.careerData(id).career;
        },
        career: () => setup.InfirmaryDistrict.careerData(id).career,
        supervisor: () => setup.InfirmaryDistrict.supervisor(id),
        skills: () => {
            const data = setup.InfirmaryDistrict.careerData(id);
            return (data.grades[Number(data.career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const data = setup.InfirmaryDistrict.careerData(id);
            const pending = data.career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((data.grades[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const data = setup.InfirmaryDistrict.careerData(id);
            const grade = data.grades[Number(data.career.grade)] || {};
            return { minutes: Number(grade.duration) || 0, options: { intensity: "moderate", heat: "cold", skills: grade.skills || [] } };
        },
        work: () => setup.InfirmaryDistrict.workShift(id, true),
        promote() { const c = setup.InfirmaryDistrict.careerData(id).career; return c.pendingPromotion !== null ? Boolean(setup.InfirmaryDistrict.acceptPromotion(id)) : false; }
    };
    if (id === "guard") return {
        locationId: setup.EntranceBarracks.LOCATION_ID,
        init() {
            const state = setup.EntranceBarracks.ensure();
            state.application.status = "accepted"; state.career.grade = 0; state.career.standing = 2; state.career.shifts = 0; state.career.pendingPromotion = null;
            setup.WorldState.setEmployment("barracksGuard0");
            return state.career;
        },
        career: () => setup.EntranceBarracks.ensure().career,
        supervisor: () => null,
        skills: () => {
            const career = setup.EntranceBarracks.ensure().career;
            return (setup.EntranceBarracks.GRADES[Number(career.grade)] || {}).skills || [];
        },
        nextSkills: () => {
            const career = setup.EntranceBarracks.ensure().career;
            const pending = career.pendingPromotion;
            return pending === null || pending === undefined ? [] : ((setup.EntranceBarracks.GRADES[Number(pending)] || {}).skills || []);
        },
        workSpec: () => {
            const career = setup.EntranceBarracks.ensure().career;
            const grade = setup.EntranceBarracks.GRADES[Number(career.grade)] || {};
            return { minutes: Number(grade.minutes) || 0, options: { ...(grade.activity || { intensity: "moderate", heat: "normal" }), skills: grade.skills || [] } };
        },
        work: () => setup.EntranceBarracks.workShift(),
        promote() { const c = setup.EntranceBarracks.ensure().career; if (c.pendingPromotion === null) return false; setup.EntranceBarracks.acceptPromotion(); return true; }
    };
    throw new Error(`unsupported career ${id}`);
}

function payMedicalDebt(setup) {
    if (!setup.Survival || typeof setup.Survival.medicalDebt !== "function") return 0;
    const debt = setup.Survival.medicalDebt();
    if (!debt || Number(debt.amount) <= 0) return 0;
    return setup.Survival.payMedicalDebt(Math.min(Number(debt.amount) || 0, Number(setup.Economy.tokens()) || 0));
}

function runEnded(setup) {
    const state = setup.Survival.ensure();
    return Boolean(state.dead || state.expelled);
}

function careerBenefits(setup) {
    const active = setup.Careers && typeof setup.Careers.active === "function" ? setup.Careers.active() : null;
    if (!active) return { profileKey: null, activePerks: [], localDiscountPct: 0 };
    const profile = typeof setup.Careers.learningProfile === "function" ? setup.Careers.learningProfile(active) : null;
    const activePerks = profile && Array.isArray(profile.perks)
        ? profile.perks.filter(perk => setup.Careers.requirementMet(active, perk)).map(perk => perk.id)
        : [];
    const locationId = setup.Careers.activeLocationId(active);
    return {
        profileKey: setup.Careers.profileKey(active),
        activePerks,
        localDiscountPct: Number(setup.Careers.localDiscount(locationId)) || 0
    };
}

function smartDevelop(setup, adapter, profile, counters) {
    if (developmentMode !== "smart" || profile.mismatch || runEnded(setup)) return false;
    if (setup.PlayerState.health() < 70 || setup.PlayerState.fatigue() > 42) return false;
    const pendingSkills = typeof adapter.nextSkills === "function" ? adapter.nextSkills() : [];
    const developmentSkills = pendingSkills.length ? pendingSkills : (typeof adapter.skills === "function" ? adapter.skills() : []);
    const ids = [...new Set(developmentSkills.filter(Boolean))]
        .filter(id => setup.CharacterCreation.skillValue(id) < setup.CharacterCreation.skillCap(id))
        .sort((a, b) => setup.CharacterCreation.skillValue(a) - setup.CharacterCreation.skillValue(b)
            || setup.Learning.experience(a) - setup.Learning.experience(b)
            || String(a).localeCompare(String(b)));
    const skillId = ids[0];
    if (!skillId) return false;

    if (setup.Learning.TRAINING_SKILLS.includes(skillId)) {
        const normalFee = Number(setup.Learning.TRAINING_FEE) || 0;
        const fee = setup.Learning.trainingFee();
        if ((Number(setup.Economy.tokens()) || 0) < fee + 6) return false;
        setup.World.arrive(setup.EntranceBarracks.LOCATION_ID);
        if (!setup.Learning.train(skillId)) return false;
        counters.sessions += 1;
        counters.trainingSessions += 1;
        if (normalFee > 0 && fee === 0) {
            counters.freeTrainingSessions += 1;
            counters.freeTrainingTokenValue += normalFee;
        }
        return true;
    }

    const perkBookIds = new Set(setup.Learning.perkBookIds());
    const matching = setup.Learning.availableBookIds()
        .filter(id => setup.Learning.BOOKS[id] && setup.Learning.BOOKS[id].skill === skillId)
        .sort((a, b) => setup.Learning.BOOKS[a].price - setup.Learning.BOOKS[b].price
            || setup.Learning.BOOKS[a].level - setup.Learning.BOOKS[b].level);
    if (!matching.length) return false;
    let bookId = matching.find(id => setup.Learning.ownsBook(id)) || matching[0];
    const book = setup.Learning.BOOKS[bookId];
    if (!setup.Learning.ownsBook(bookId)) {
        if ((Number(setup.Economy.tokens()) || 0) < Number(book.price) + 6) return false;
        setup.World.arrive(setup.CouncilHouse.LOCATION_ID);
        if (!setup.Learning.buyBook(bookId)) return false;
        counters.booksBought += 1;
    }
    setup.World.arrive(10);
    const options = setup.Learning.bookReadingOptions(bookId).filter(minutes => minutes <= 120);
    const minutes = options.includes(120) ? 120 : options.includes(60) ? 60 : options[0];
    if (!minutes || !setup.Learning.readOwnedBook(bookId, minutes)) return false;
    counters.sessions += 1;
    counters.readingSessions += 1;
    if (perkBookIds.has(bookId)) counters.careerRestrictedReadingSessions += 1;
    return true;
}

function promotionPrepared(setup, adapter) {
    const career = adapter && typeof adapter.career === "function" ? adapter.career() : null;
    if (!career || career.pendingPromotion === null || career.pendingPromotion === undefined) return false;
    const skills = typeof adapter.nextSkills === "function" ? adapter.nextSkills() : [];
    if (!skills.length) return true;
    const prepared = skills.filter(id => setup.CharacterCreation.skillValue(id) > 0 || setup.Learning.experience(id) > 0).length;
    return prepared >= Math.max(1, Math.ceil(skills.length / 2));
}

function acceptPreparedPromotion(setup, adapter) {
    if (!promotionPrepared(setup, adapter)) return false;
    return Boolean(adapter && typeof adapter.promote === "function" && adapter.promote());
}

function eatMeal(setup) {
    if (setup.PlayerState.hunger() < 28) return;
    setup.World.arrive(setup.CommunalRestaurant.LOCATION_ID);
    setup.CommunalRestaurant.ensure();
    if (!setup.CommunalRestaurant.mealWindow()) return;
    const price = setup.CommunalRestaurant.mealPrice();
    if (setup.Economy.tokens() >= price) setup.CommunalRestaurant.eatMeal();
}

function sleepToMorning(setup) {
    setup.World.arrive(10);
    useSupplies(setup);
    const minute = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
    if (minute < 21 * 60) setup.GameTime.advance((21 * 60) - minute);
    useSupplies(setup);
    setup.Housing.rest(8);
    useSupplies(setup);
    if (!setup.Survival.ensure().dead && setup.PlayerState.fatigue() > 25) { setup.Housing.rest(2); useSupplies(setup); }
    if (!setup.Survival.ensure().dead) {
        const wake = setup.WorldState.currentHour() * 60 + setup.WorldState.currentMinute();
        if (wake < 7 * 60) setup.GameTime.advance((7 * 60) - wake);
    }
}

function snapshot(setup, adapter) {
    const career = adapter.career();
    const supervisor = adapter.supervisor();
    const relation = supervisor && supervisor.playerRelation ? supervisor.playerRelation : null;
    return {
        alive: !runEnded(setup),
        expelled: Boolean(setup.Survival.ensure().expelled),
        health: Number(setup.PlayerState.health()) || 0,
        tokens: Number(setup.Economy.tokens()) || 0,
        hunger: Number(setup.PlayerState.hunger()) || 0,
        thirst: Number(setup.PlayerState.thirst()) || 0,
        fatigue: Number(setup.PlayerState.fatigue()) || 0,
        stress: Number(setup.PlayerState.stress()) || 0,
        standing: Number(career.standing) || 0,
        grade: Number(career.grade) || 0,
        shifts: Number(career.shifts) || 0,
        pendingPromotion: career.pendingPromotion ?? null,
        foodRations: Number(setup.Economy.supply("foodRations")) || 0,
        waterFlasks: Number(setup.Economy.supply("waterFlasks")) || 0,
        medicalDebt: Number(setup.Survival?.medicalDebt?.()?.amount) || 0,
        careerBenefits: careerBenefits(setup),
        relation: relation ? {
            affinity: Number(relation.affinity) || 0,
            trust: Number(relation.trust) || 0,
            respect: Number(relation.respect) || 0,
            familiarity: Number(relation.familiarity) || 0
        } : null
    };
}

function simulate(profile, difficulty, runSeedSuffix) {
    const runtime = createRuntime(bundle);
    const { setup, State, context } = runtime;
    context.settings.soupirDifficulty = difficulty;
    State.variables = baseVariables(setup, {
        rngState: { version: 1, seed: runSeedSuffix ? `career-audit:${profile.id}:${runSeedSuffix}` : `career-audit:${profile.id}`, counters: {}, persistent: {} },
        day: 1, hour: 7, minute: 0, location: "centralSquare", locationId: setup.CentralSquare.LOCATION_ID,
        health: 100, hunger: 18, thirst: 12, fatigue: 8, stress: 28,
        foodRations: 2, waterFlasks: 1, money: 12,
        infirmaryAssessmentComplete: true,
        infirmaryStage: "finished",
        character: setup.CharacterCreation.newCharacter(), npcPopulation: []
    });
    State.passage = "CareerBalanceAudit";
    buildCharacter(setup, profile);
    installHeadlessCareerChoices(setup);
    setup.NPC.ensurePopulation();
    setup.Mentors.ensureAssignments();
    setup.Housing.assign("private");
    const housing = setup.Housing.ensure();
    housing.levels.bedding = Math.max(1, Number(housing.levels.bedding) || 0);
    housing.durability.bedding = Math.max(55, Number(housing.durability.bedding) || 0);

    const adapter = careerAdapter(setup, profile.career);
    adapter.init();
    const startingSkills = skillSnapshot(setup);
    // Opt-in diagnostics: track real survival and market state without changing
    // decision-making or the benchmark's seeded RNG.
    const trace = phase => {
        if (!traceFile) return;
        const market = setup.CentralSquare.ensure();
        fs.appendFileSync(traceFile, JSON.stringify({
            profile: profile.id, difficulty, seed: runSeedSuffix, phase,
            day: setup.WorldState.currentDay(), minute: setup.WorldState.minuteOfDay(),
            cash: setup.Economy.tokens(), thirst: setup.PlayerState.thirst(),
            water: setup.Economy.supply("waterFlasks"),
            food: setup.Economy.supply("foodRations"),
            inventoryCount: setup.Inventory.count(),
            inventoryCapacity: setup.Inventory.capacity(),
            canAddOne: setup.Inventory.canAdd(1),
            waterMarketStock: market.stock.waterFlask,
            marketOpen: setup.CentralSquare.marketIsOpen(),
            waterPrice: setup.CentralSquare.dailyPrice("waterFlask"),
            fatigue: setup.PlayerState.fatigue(),
            location: setup.WorldState.locationId()
        }) + "\n");
    };
    const stats = { surplusRationsEatenForWater: 0 };
    const result = {
        policy: stats,
        profile: profile.id, label: profile.label, difficulty, seed: runSeedSuffix || "default", mismatch: Boolean(profile.mismatch),
        character: { age: profile.age, occupation: profile.occupation, background: profile.background, skills: startingSkills },
        snapshots: {}, collapses: 0, promotions: 0, deathDay: null, expelledDay: null,
        development: {
            mode: profile.mismatch ? "none-control" : developmentMode,
            sessions: 0,
            trainingSessions: 0,
            freeTrainingSessions: 0,
            freeTrainingTokenValue: 0,
            readingSessions: 0,
            careerRestrictedReadingSessions: 0,
            booksBought: 0
        }
    };

    for (let simulatedDay = 1; simulatedDay <= days; simulatedDay += 1) {
        if (runEnded(setup)) {
            if (setup.Survival.ensure().dead) result.deathDay = result.deathDay || setup.WorldState.currentDay();
            if (setup.Survival.ensure().expelled) result.expelledDay = result.expelledDay || setup.WorldState.currentDay();
            break;
        }
        result.collapses = Math.max(result.collapses, Number(setup.Survival.ensure().rescuesUsed) || 0);
        trace("morning-start");
        eatMeal(setup); useSupplies(setup); trace("before-shop");
        buyEssentials(setup, { stats }); trace("after-shop");
        useSupplies(setup); payMedicalDebt(setup);

        const currentDay = Number(setup.WorldState.currentDay()) || simulatedDay;
        const recoveryDay = currentDay % 7 === 0;
        const fit = setup.PlayerState.health() > 60 && setup.PlayerState.fatigue() < 45;
        if (recoveryDay) {
            smartDevelop(setup, adapter, profile, result.development);
            if (acceptPreparedPromotion(setup, adapter)) result.promotions += 1;
        }
        if (!recoveryDay && fit && prepareForShift(setup, adapter, stats)) {
            setup.World.arrive(adapter.locationId);
            const before = Number(adapter.career().shifts) || 0;
            adapter.work();
            const after = Number(adapter.career().shifts) || 0;
            if (after > before && acceptPreparedPromotion(setup, adapter)) result.promotions += 1;
        }
        trace("after-work");
        useSupplies(setup); payMedicalDebt(setup);
        if (!runEnded(setup)) sleepToMorning(setup);
        trace("after-sleep");
        payMedicalDebt(setup);
        result.collapses = Math.max(result.collapses, Number(setup.Survival.ensure().rescuesUsed) || 0);
        if (snapshotDays.includes(simulatedDay)) result.snapshots[String(simulatedDay)] = snapshot(setup, adapter);
        if (runEnded(setup)) {
            if (setup.Survival.ensure().dead) result.deathDay = result.deathDay || simulatedDay;
            if (setup.Survival.ensure().expelled) result.expelledDay = result.expelledDay || simulatedDay;
            break;
        }
    }
    result.end = snapshot(setup, adapter);
    return result;
}

const results = [];
for (const difficulty of difficulties) {
    for (const profile of profiles) {
        for (let run = 1; run <= runs; run += 1) {
            const suffix = runs === 1 ? seedSuffix : `${seedSuffix || "batch"}:${run}`;
            results.push(simulate(profile, difficulty, suffix));
        }
    }
}
const summary = {};
for (const difficulty of difficulties) {
    const subset = results.filter(result => result.difficulty === difficulty);
    const alive = subset.filter(result => result.end.alive);
    summary[difficulty] = {
        alive: alive.length,
        total: subset.length,
        deaths: subset.filter(result => !result.end.alive).map(result => ({ profile: result.profile, day: result.deathDay })),
        meanHealthSurvivors: alive.length ? Number((alive.reduce((sum, result) => sum + result.end.health, 0) / alive.length).toFixed(1)) : null,
        meanTokensSurvivors: alive.length ? Number((alive.reduce((sum, result) => sum + result.end.tokens, 0) / alive.length).toFixed(1)) : null
    };
}
console.log(JSON.stringify({ simulatorVersion: 3, gameVersion: createRuntime(bundle).setup.GAME_VERSION, days, runs, difficulties, developmentMode, snapshotDays, summary, results }, null, 2));
process.exit(0);
