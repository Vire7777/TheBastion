"use strict";

/*
 * SOUPIR: The Bastion — MyceliumWorks
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.MyceliumWorks.workforce = setup.Careers.createWorkforceHelpers({
    locationId: setup.MyceliumWorks.LOCATION_ID,
    occupations: () => setup.MyceliumWorks.WORK_OCCUPATIONS,
    careerDefaults: { promotionReviewDay: 0, promotionCooldownUntil: 0 },
    ensureState: () => setup.MyceliumWorks.ensure(),
    careerData: (type, state) => setup.MyceliumWorks.careerData(type, state),
    ensureRanks: () => setup.MyceliumWorks.ensureRanks(),
    supervisorFlags: { press: "pressSupervisor", cutter: "cutterSupervisor" },
    supervisorOccupations: {
        press: ["myceliumWorker", "chemist"],
        cutter: ["rondeCutter", "chemist", "myceliumWorker"]
    }
});
setup.MyceliumWorks.defaultCareer = setup.MyceliumWorks.workforce.defaultCareer;
setup.MyceliumWorks.presentWorkers = setup.MyceliumWorks.workforce.presentWorkers;
setup.MyceliumWorks.allWorkers = setup.MyceliumWorks.workforce.allWorkers;
setup.MyceliumWorks.supervisor = setup.MyceliumWorks.workforce.supervisor;

setup.MyceliumWorks.assignTeam = setup.Careers.createStandardTeamAssignment({
    ensureState: () => setup.MyceliumWorks.ensure(),
    careerData: (type, state) => setup.MyceliumWorks.careerData(type, state),
    ensureRanks: () => setup.MyceliumWorks.ensureRanks(),
    supervisor: type => setup.MyceliumWorks.supervisor(type),
    allWorkers: occupations => setup.MyceliumWorks.allWorkers(occupations),
    rankKey: type => type === "press" ? "pressGrade" : "cutterGrade",
    occupations: type => type === "press" ? ["myceliumWorker", "chemist"] : ["rondeCutter", "chemist", "myceliumWorker"],
    revealCoworker: person => setup.MyceliumWorks.revealCoworker(person),
    changeRelation: (person, changes) => setup.MyceliumWorks.changeRelation(person, changes)
});

setup.MyceliumWorks.characterIdentifiers = function () {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : setup.PlayerState.character();
    const idOf = value => typeof value === "string" ? value : value && typeof value.id === "string" ? value.id : "";
    return new Set((character ? [character.occupation, character.occupationId, character.formerOccupation, character.background, character.publicBackground, character.secretBackground] : [])
        .concat([setup.WorldState.occupation()]).map(idOf).filter(Boolean));
};

setup.MyceliumWorks.hasCharacterIdentifier = function (...ids) {
    const known = setup.MyceliumWorks.characterIdentifiers();
    return ids.some(id => known.has(id));
};

setup.MyceliumWorks.correctAnswerUnlocked = function (questionId) {
    const skill = setup.MyceliumWorks.skill;
    const learned = id => setup.Learning && typeof setup.Learning.hasKnowledge === "function" && setup.Learning.hasKnowledge(id);
    switch (questionId) {
    case "bourdonCalm": return learned("bourdonCalm") || skill("mycology") >= 2 || setup.MyceliumWorks.hasCharacterIdentifier("myceliumHarvester", "rondeCollector", "circleMember", "fungalFanatic");
    case "crocheuses": return learned("crocheuses") || skill("mycology") >= 2 || (skill("survival") >= 2 && skill("observation") >= 1) || setup.MyceliumWorks.hasCharacterIdentifier("rondeCollector", "beyondWalls");
    case "rondesUse": return learned("rondesUse") || (skill("mycology") >= 1 && skill("preservation") >= 1) || setup.MyceliumWorks.hasCharacterIdentifier("myceliumHarvester", "rondeCollector");
    case "mortBlanche": return learned("mortBlanche") || skill("mycology") >= 2 || setup.MyceliumWorks.hasCharacterIdentifier("circleMember", "fungalFanatic", "myceliumHarvester");
    case "fire": return learned("fireEcology") || skill("mycology") >= 2 || (setup.MyceliumWorks.hasCharacterIdentifier("formerBurner") && skill("fireHandling") >= 2) || setup.MyceliumWorks.hasCharacterIdentifier("fungalFanatic");
    case "cutBreath": return learned("cutBreath") || skill("mycology") >= 2 || setup.MyceliumWorks.hasCharacterIdentifier("rondeCollector", "myceliumHarvester");
    case "rondePressure": return learned("rondePressure") || skill("mycology") >= 2 || (skill("observation") >= 2 && skill("mechanics") >= 1) || setup.MyceliumWorks.hasCharacterIdentifier("rondeCollector");
    case "freshMaterial": return learned("freshMaterial") || skill("mycology") >= 2 || (skill("pharmacology") >= 1 && skill("preservation") >= 1) || setup.MyceliumWorks.hasCharacterIdentifier("myceliumHarvester");
    case "cutterSafety": return learned("cutterSafety") || (skill("mycology") >= 2 && skill("willpower") >= 1) || setup.MyceliumWorks.hasCharacterIdentifier("rondeCollector", "myceliumHarvester");
    default: return false;
    }
};

setup.MyceliumWorks.recruitmentQuestionIds = function (type) {
    const common = setup.Utils.shuffle(Object.keys(setup.MyceliumWorks.RECRUITMENT_QUESTIONS).filter(id => setup.MyceliumWorks.RECRUITMENT_QUESTIONS[id].branch === "common")).slice(0, 4);
    const branch = type === "press" ? "freshMaterial" : "cutterSafety";
    return setup.Utils.shuffle(common.concat([branch]));
};

setup.MyceliumWorks.recruitmentBranchForWorker = function (person) {
    setup.MyceliumWorks.ensureRanks();
    if (!person) return setup.Utils.randomInt(0, 1) ? "press" : "cutter";
    if (person.occupation === "rondeCutter" || person.cutterSupervisor) return "cutter";
    if (person.occupation === "myceliumWorker" || person.pressSupervisor) return "press";
    const press = Number(person.pressGrade) || 0;
    const cutter = Number(person.cutterGrade) || 0;
    return cutter > press ? "cutter" : "press";
};

setup.MyceliumWorks.recruitmentWorker = function () {
    setup.MyceliumWorks.ensureRanks();
    const present = setup.MyceliumWorks.presentWorkers().filter(person => {
        const type = setup.MyceliumWorks.recruitmentBranchForWorker(person);
        const rank = type === "press" ? Number(person.pressGrade) || 0 : Number(person.cutterGrade) || 0;
        return rank >= 2 || person.pressSupervisor || person.cutterSupervisor;
    });
    return setup.Utils.pick(present);
};

setup.MyceliumWorks.maybeStartRecruitmentConversation = function () {
    const state = setup.MyceliumWorks.ensure();
    if (!setup.Careers.canAcceptNewEmployment() || setup.MyceliumWorks.activeCareerType(state)) return false;
    if (setup.Utils.randomInt(1, 100) > 25) return false;
    const person = setup.MyceliumWorks.recruitmentWorker();
    if (!person) return false;
    const type = setup.MyceliumWorks.recruitmentBranchForWorker(person);
    if (Number(state.recruitmentAttemptDay[type]) === Number(setup.WorldState.currentDay())) return false;
    state.recruitmentAttemptDay[type] = Number(setup.WorldState.currentDay()) || 1;
    setup.MyceliumWorks.revealCoworker(person);
    setup.MyceliumWorks.changeRelation(person, { familiarity: 2 });
    if (typeof setup.MyceliumWorks.openRecruitmentInterest === "function") {
        setTimeout(() => setup.MyceliumWorks.openRecruitmentInterest(person, type), 0);
        return true;
    }
    return false;
};

setup.MyceliumWorks.promotionRequirements = function (type, nextGrade) {
    /* Promotions are earned with the skills practised by the CURRENT post. A
       promotion may deliberately change the skill mix as responsibility grows. */
    const press = {
        1: { shifts: 3, standing: 8, trust: 4, skills: { strength: 1, endurance: 1 } },
        2: { shifts: 9, standing: 25, trust: 12, skills: { strength: 1, fireHandling: 1, mycology: 1 } },
        3: { shifts: 18, standing: 42, trust: 25, skills: { mechanics: 2, metalworking: 2, fireHandling: 2 } },
        4: { shifts: 32, standing: 65, trust: 42, skills: { mycology: 3, pharmacology: 2, preservation: 2 } }
    };
    const cutter = {
        1: { shifts: 4, standing: 8, trust: 4, skills: { endurance: 1, preservation: 1 } },
        2: { shifts: 10, standing: 25, trust: 12, skills: { agility: 2, mycology: 1, willpower: 1 } },
        3: { shifts: 20, standing: 42, trust: 25, skills: { agility: 2, pharmacology: 2, fireHandling: 1 } },
        4: { shifts: 34, standing: 65, trust: 42, skills: { mycology: 3, crafting: 2, pharmacology: 3 } }
    };
    return (type === "press" ? press : cutter)[nextGrade] || null;
};

setup.MyceliumWorks.standardCareer = setup.Careers.createStandardCareerLifecycle({
    ensureState: () => setup.MyceliumWorks.ensure(),
    activeCareerType: state => setup.MyceliumWorks.activeCareerType(state),
    personRole: (person, type) => setup.MyceliumWorks.personRole(person, type),
    careerData: (type, state) => setup.MyceliumWorks.careerData(type, state),
    assignTeam: type => setup.MyceliumWorks.assignTeam(type),
    syncEmployment: state => setup.MyceliumWorks.syncEmployment(state),
    supervisor: type => setup.MyceliumWorks.supervisor(type),
    changeRelation: (person, changes) => setup.MyceliumWorks.changeRelation(person, changes),
    setResult: (key, vars, tone) => setup.MyceliumWorks.setResult(key, vars, tone),
    promotionRequirements: (type, grade) => setup.MyceliumWorks.promotionRequirements(type, grade),
    requirementsMet: (type, requirements) => setup.MyceliumWorks.requirementsMet(type, requirements),
    alreadyEmployedKey: "mycelium.result.alreadyEmployed",
    hiredKey: type => `mycelium.result.hired.${type}`,
    promotedKey: "mycelium.result.promoted",
    promotionDeclinedKey: "mycelium.result.promotionDeclined",
    recruitmentKey: type => `myceliumWorks:${type}`
});
setup.MyceliumWorks.personCareer = setup.MyceliumWorks.standardCareer.personCareer;
setup.MyceliumWorks.applyCareer = setup.MyceliumWorks.standardCareer.applyCareer;
setup.MyceliumWorks.maybeOfferPromotion = setup.MyceliumWorks.standardCareer.maybeOfferPromotion;
setup.MyceliumWorks.acceptPromotion = setup.MyceliumWorks.standardCareer.acceptPromotion;
setup.MyceliumWorks.declinePromotion = setup.MyceliumWorks.standardCareer.declinePromotion;

setup.MyceliumWorks.workShift = function (type, confirmed) {
    const state = setup.MyceliumWorks.ensure();
    const data = setup.MyceliumWorks.careerData(type, state);
    const career = data.career;
    const grade = data.grades[career.grade];
    if (!grade) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.MyceliumWorks.setResult, setup.MyceliumWorks.refresh)) return false;
    const closedContext = type === "press" ? "mycelium:press" : "mycelium:cutter";
    if (setup.CityCrises && setup.CityCrises.blockWork(closedContext, setup.MyceliumWorks.setResult, setup.MyceliumWorks.refresh)) return false;
    if (setup.Sabotage.closed(closedContext)) {
        setup.MyceliumWorks.setResult(type === "press" ? "sabotage.blocked.myceliumPress" : "sabotage.blocked.myceliumCutter", {}, "bad");
        setup.MyceliumWorks.refresh();
        return false;
    }
    if (!setup.MyceliumWorks.canFit(grade.duration)) {
        setup.MyceliumWorks.setResult("mycelium.result.tooLate", {}, "bad");
        setup.MyceliumWorks.refresh();
        return false;
    }
    const activitySettings = { ...grade.activity, skills: grade.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(grade.duration, activitySettings, () => setup.MyceliumWorks.workShift(type, true))) {
        return false;
    }
    const supervisor = setup.MyceliumWorks.supervisor(type);
    const action = type === "press" ? "pressShift" : "cuttingShift";
    const resolution = setup.InteractionResolution.resolve(supervisor, {
        action,
        context: "work",
        difficulty: setup.Sabotage.difficulty(9 + career.grade * 3, "myceliumWorks"),
        skills: grade.skills,
        professionalStanding: career.standing,
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    setup.Careers.markWorkToday(career);
    const activityResult = setup.MyceliumWorks.advance(grade.duration, activitySettings, type === "cutter" ? 3 : 2);
    if (activityResult && activityResult.interrupted) {
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(grade.salary, activityResult), "myceliumWorks");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + interruptedPay);
        career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
        setup.Reputation.district.change(6, interruptedPay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
        setup.MyceliumWorks.syncEmployment(state);
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("mycelium.action.work"),
            pay: interruptedPay
        });
    }
    career.shifts += 1;
    let pay = grade.salary;
    let tone = "neutral";
    let key;
    if (resolution.outcome === "exceptional") {
        pay += 2; career.standing += 4; tone = "good";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 5, trust: 4, respect: 4 });
        key = `mycelium.result.shift.${type}.exceptional`;
    } else if (resolution.outcome === "success") {
        career.standing += 3; tone = "good";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 5, trust: 3, respect: 3 });
        key = `mycelium.result.shift.${type}.success`;
    } else if (resolution.outcome === "partial") {
        pay = Math.max(1, pay - 2); career.standing -= 1;
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -1 });
        key = `mycelium.result.shift.${type}.partial`;
    } else if (resolution.outcome === "failure") {
        pay = Math.max(0, pay - 4); career.standing -= 3; tone = "bad";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -2, respect: -2 });
        key = `mycelium.result.shift.${type}.failure`;
    } else {
        pay = 0; career.standing -= 6; tone = "bad";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 5, affinity: -2, trust: -4, respect: -4 });
        key = `mycelium.result.shift.${type}.disaster`;
    }
    pay = setup.Sabotage.pay(pay, "myceliumWorks");
    career.standing = setup.Utils.clamp(career.standing, -100, 100);
    setup.Reputation.district.change(6, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);
    const settlement = setup.EconomicPressure.settleWage(pay, {
        locationId: setup.MyceliumWorks.LOCATION_ID, grade: career.grade, standing: career.standing,
        rations: grade.ration || 0, water: grade.water || 0
    });
    pay = settlement.pay;
    const receivedRations = settlement.ration;
    const receivedWater = settlement.water || 0;
    const injury = setup.MyceliumWorks.maybeInjure(
        resolution.outcome,
        setup.Sabotage.hazard(grade.hazard, "myceliumWorks"),
        setup.Sabotage.difficulty(9 + career.grade * 3, "myceliumWorks"),
        grade.skills
    );
    if (setup.MyceliumWorks.maybeOfferPromotion(type)) key = "mycelium.result.promotionOffered";
    setup.MyceliumWorks.setResult(key, {
        pay,
        ration: receivedRations,
        water: receivedWater,
        supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("mycelium.unknownEmployer"),
        grade: career.pendingPromotion !== null ? setup.t(`${data.gradePrefix}.${career.pendingPromotion}`) : "",
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`mycelium.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    setup.EconomicPressure.decorateSettlementResult(state, settlement);
    setup.Learning.decorateResult(state, setup.Learning.grantWork(grade.skills));
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(state, injury);
    setup.MyceliumWorks.syncEmployment(state);
    setup.MyceliumWorks.refresh();
    // A completed shift counts as worked even when the performance check failed.
    return true;
};

setup.MyceliumWorks.standardWorkConversation = setup.Careers.createStandardWorkConversation({
    locationId: setup.MyceliumWorks.LOCATION_ID,
    personCareer: person => setup.MyceliumWorks.personCareer(person),
    personRole: (person, type) => setup.MyceliumWorks.personRole(person, type),
    careerData: type => setup.MyceliumWorks.careerData(type),
    supervisor: type => setup.MyceliumWorks.supervisor(type),
    changeRelation: (person, changes) => setup.MyceliumWorks.changeRelation(person, changes),
    unknownEmployerKey: "mycelium.unknownEmployer"
});
setup.MyceliumWorks.workConversationActions = setup.MyceliumWorks.standardWorkConversation.actions;
setup.MyceliumWorks.resolveWorkConversation = setup.MyceliumWorks.standardWorkConversation.resolveAction;

/* Register the mycelium press and Ronde-cutting careers. */

setup.Careers.register("myceliumWorks", {
    getActive() {
        const state = setup.MyceliumWorks.ensure();
        const type = setup.MyceliumWorks.activeCareerType(state);
        if (!type) return null;
        const career = setup.MyceliumWorks.careerData(type, state).career;
        return { type, state, locationId: setup.MyceliumWorks.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(career.shifts) || 0 };
    },
    render(container, active) {
        setup.MyceliumWorks.renderWorkCareer(container, active.type);
    },
    conversationActions(person) {
        return setup.MyceliumWorks.workConversationActions(person);
    },
    resolveConversation(person, actionId) {
        return setup.MyceliumWorks.resolveWorkConversation(person, actionId);
    }
});
