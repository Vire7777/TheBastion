"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops.workforce = setup.Careers.createWorkforceHelpers({
    locationId: setup.Workshops.LOCATION_ID,
    occupations: () => setup.Workshops.WORK_OCCUPATIONS,
    careerDefaults: { promotionReviewDay: 0, promotionCooldownUntil: 0 },
    ensureState: () => setup.Workshops.ensure(),
    careerData: (type, state) => setup.Workshops.careerData(type, state),
    ensureRanks: () => setup.Workshops.ensureRanks(),
    supervisorFlags: { forge: "forgeSupervisor", repair: "repairSupervisor" },
    supervisorOccupations: { forge: ["blacksmith"], repair: ["mechanic", "repairer"] }
});
setup.Workshops.defaultCareer = setup.Workshops.workforce.defaultCareer;
setup.Workshops.presentWorkers = setup.Workshops.workforce.presentWorkers;
setup.Workshops.allWorkers = setup.Workshops.workforce.allWorkers;
setup.Workshops.supervisor = setup.Workshops.workforce.supervisor;

setup.Workshops.assignTeam = setup.Careers.createStandardTeamAssignment({
    ensureState: () => setup.Workshops.ensure(),
    careerData: (type, state) => setup.Workshops.careerData(type, state),
    ensureRanks: () => setup.Workshops.ensureRanks(),
    supervisor: type => setup.Workshops.supervisor(type),
    allWorkers: occupations => setup.Workshops.allWorkers(occupations),
    rankKey: type => type === "forge" ? "forgeGrade" : "repairGrade",
    occupations: type => type === "forge" ? ["blacksmith"] : ["mechanic", "repairer"],
    revealCoworker: person => setup.Workshops.revealCoworker(person),
    changeRelation: (person, changes) => setup.Workshops.changeRelation(person, changes)
});

setup.Workshops.promotionRequirements = function (type, nextGrade) {
    const forge = {
        /* Promotion checks deliberately use the skills practised by the CURRENT
         * grade. A promotion may introduce new responsibilities and therefore
         * new skills, but the player earns that promotion by mastering the work
         * they have actually been doing. Books/training can accelerate this. */
        1: { shifts: 3, standing: 8, trust: 4, skills: { strength: 1, metalworking: 1, fireHandling: 1 } },
        2: { shifts: 9, standing: 25, trust: 12, skills: { mechanics: 1, fireHandling: 1, metalworking: 1 } },
        3: { shifts: 18, standing: 42, trust: 25, skills: { metalworking: 2, strength: 1, fireHandling: 2 } },
        4: { shifts: 32, standing: 65, trust: 42, skills: { metalworking: 3, fireHandling: 2, learning: 1, commerce: 1 } }
    };
    const repair = {
        1: { shifts: 4, standing: 8, trust: 4, skills: { scavenging: 1, commerce: 1 } },
        2: { shifts: 10, standing: 25, trust: 12, skills: { mechanics: 2, metalworking: 2, agility: 1 } },
        3: { shifts: 20, standing: 42, trust: 25, skills: { mechanics: 2, metalworking: 2, learning: 2 } },
        4: { shifts: 34, standing: 65, trust: 42, skills: { mechanics: 3, learning: 2, commerce: 2 } }
    };
    return (type === "forge" ? forge : repair)[nextGrade] || null;
};

setup.Workshops.standardCareer = setup.Careers.createStandardCareerLifecycle({
    ensureState: () => setup.Workshops.ensure(),
    activeCareerType: state => setup.Workshops.activeCareerType(state),
    personRole: (person, type) => setup.Workshops.personRole(person, type),
    careerData: (type, state) => setup.Workshops.careerData(type, state),
    assignTeam: type => setup.Workshops.assignTeam(type),
    syncEmployment: state => setup.Workshops.syncEmployment(state),
    supervisor: type => setup.Workshops.supervisor(type),
    changeRelation: (person, changes) => setup.Workshops.changeRelation(person, changes),
    setResult: (key, vars, tone) => setup.Workshops.setResult(key, vars, tone),
    promotionRequirements: (type, grade) => setup.Workshops.promotionRequirements(type, grade),
    requirementsMet: (type, requirements) => setup.Workshops.requirementsMet(type, requirements),
    alreadyEmployedKey: "workshops.result.alreadyEmployed",
    hiredKey: type => `workshops.result.hired.${type}`,
    promotedKey: "workshops.result.promoted",
    promotionDeclinedKey: "workshops.result.promotionDeclined",
    recruitmentKey: type => `workshops:${type}`
});
setup.Workshops.personCareer = setup.Workshops.standardCareer.personCareer;
setup.Workshops.applyCareer = setup.Workshops.standardCareer.applyCareer;
setup.Workshops.maybeOfferPromotion = setup.Workshops.standardCareer.maybeOfferPromotion;
setup.Workshops.acceptPromotion = setup.Workshops.standardCareer.acceptPromotion;
setup.Workshops.declinePromotion = setup.Workshops.standardCareer.declinePromotion;

/* Base difficulty of a forge or repair shift. The entry grade used to start
 * at 9, far above the restaurant (2) or the infirmary (3): even a former
 * smith failed half of the first shifts and could not live on the entry wage. */
setup.Workshops.shiftDifficulty = function (grade) {
    return 6 + (Number(grade) || 0) * 3;
};

setup.Workshops.workShift = function (type, confirmed) {
    const state = setup.Workshops.ensure();
    const data = setup.Workshops.careerData(type, state);
    const career = data.career;
    const grade = data.grades[career.grade];
    if (!grade) return false;
    if (setup.Careers.blockRepeatedWork(career, setup.Workshops.setResult, setup.Workshops.refresh)) return false;
    const closureKey = type === "forge" ? "workshops:forge" : "workshops:repair";
    if (setup.CityCrises && setup.CityCrises.blockWork(closureKey, setup.Workshops.setResult, setup.Workshops.refresh)) return false;
    if (setup.Sabotage.closed(closureKey)) {
        setup.Workshops.setResult(type === "forge" ? "sabotage.blocked.workshopsForge" : "sabotage.blocked.workshopsRepair", {}, "bad");
        setup.Workshops.refresh();
        return false;
    }
    if (!setup.Workshops.canFit(grade.duration)) {
        setup.Workshops.setResult("workshops.result.tooLate", {}, "bad");
        setup.Workshops.refresh();
        return false;
    }
    const forgeWaterActive = type === "forge" && setup.Careers.hasPerk("forgeWater");
    const activitySettings = { ...grade.activity, skills: grade.skills, freeWater: forgeWaterActive };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(grade.duration, activitySettings, () => setup.Workshops.workShift(type, true))) {
        return false;
    }
    if (forgeWaterActive) setup.PlayerState.setThirst(0);
    const supervisor = setup.Workshops.supervisor(type);
    const action = type === "forge" ? "forgeShift" : "repairShift";
    const resolution = setup.InteractionResolution.resolve(supervisor, {
        action,
        context: "work",
        difficulty: setup.Sabotage.difficulty(setup.Workshops.shiftDifficulty(career.grade), "workshops"),
        baseModifier: setup.Workshops.baseWorkModifier(action),
        skills: grade.skills,
        professionalStanding: career.standing,
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    setup.Careers.markWorkToday(career);
    const activityResult = setup.Workshops.advance(grade.duration, activitySettings, type === "forge" ? 3 : 2);
    if (activityResult && activityResult.interrupted) {
        const interruptedPay = setup.Sabotage.pay(setup.Survival.interruptedPay(grade.salary, activityResult), "workshops");
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + interruptedPay);
        career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
        setup.Reputation.district.change(8, interruptedPay > 0 ? -1 : -2);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
        setup.Workshops.syncEmployment(state);
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("workshops.action.work"),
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
        key = `workshops.result.shift.${type}.exceptional`;
    } else if (resolution.outcome === "success") {
        career.standing += 3; tone = "good";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 5, trust: 3, respect: 3 });
        key = `workshops.result.shift.${type}.success`;
    } else if (resolution.outcome === "partial") {
        pay = Math.max(1, pay - 2); career.standing -= 1;
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -1 });
        key = `workshops.result.shift.${type}.partial`;
    } else if (resolution.outcome === "failure") {
        pay = Math.max(0, pay - 4); career.standing -= 3; tone = "bad";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -2, respect: -2 });
        key = `workshops.result.shift.${type}.failure`;
    } else {
        pay = 0; career.standing -= 6; tone = "bad";
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 5, affinity: -2, trust: -4, respect: -4 });
        key = `workshops.result.shift.${type}.disaster`;
    }
    career.standing = setup.Utils.clamp(career.standing, -100, 100);
    setup.Reputation.district.change(8, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);
    pay = setup.Sabotage.pay(pay, "workshops");
    const settlement = setup.EconomicPressure.settleWage(pay, {
        locationId: setup.Workshops.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0
    });
    pay = settlement.pay;
    const receivedRations = settlement.ration;
    const sabotageHazard = setup.Sabotage.hazard(grade.hazard, "workshops");
    const injury = setup.Workshops.maybeInjure(resolution.outcome, sabotageHazard, setup.Sabotage.difficulty(setup.Workshops.shiftDifficulty(career.grade), "workshops"), grade.skills);
    if (setup.Workshops.maybeOfferPromotion(type)) key = "workshops.result.promotionOffered";
    setup.Workshops.setResult(key, {
        pay,
        ration: receivedRations,
        supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t("workshops.unknownEmployer"),
        grade: career.pendingPromotion !== null ? setup.t(`${data.gradePrefix}.${career.pendingPromotion}`) : "",
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`workshops.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    setup.EconomicPressure.decorateSettlementResult(state, settlement);
    const learningReport = setup.Learning.grantWork(grade.skills);
    setup.Learning.decorateResult(state, learningReport);
    if (forgeWaterActive) setup.PlayerState.setThirst(0);
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(state, injury);
    // Append after all wage/injury decorators, which may replace lastResult.
    // This is an ordinary shift note, never a new 5-percent context event.
    if (type === "forge" && setup.StoryObjects) {
        const discovered = setup.StoryObjects.tryDiscover("shift", career.shifts);
        if (discovered && state.lastResult) state.lastResult.storyDiscoveryKey = discovered.key;
    }
    setup.Workshops.syncEmployment(state);
    setup.Workshops.refresh();
    // A completed shift counts as worked even when the performance check failed.
    return true;
};

setup.Workshops.hasRegisteredWorkshopCareer = function () {
    return Boolean(setup.Workshops.activeCareerType(setup.Workshops.ensure()));
};

setup.Workshops.serviceRequiresWorkshopCareer = function (service) {
    return service === "sharpen" || service === "protection";
};

setup.Workshops.standardWorkConversation = setup.Careers.createStandardWorkConversation({
    locationId: setup.Workshops.LOCATION_ID,
    personCareer: person => setup.Workshops.personCareer(person),
    personRole: (person, type) => setup.Workshops.personRole(person, type),
    careerData: type => setup.Workshops.careerData(type),
    supervisor: type => setup.Workshops.supervisor(type),
    changeRelation: (person, changes) => setup.Workshops.changeRelation(person, changes),
    unknownEmployerKey: "workshops.unknownEmployer"
});
setup.Workshops.workConversationActions = setup.Workshops.standardWorkConversation.actions;
setup.Workshops.resolveWorkConversation = setup.Workshops.standardWorkConversation.resolveAction;

/* Register the forge and repair careers with the shared career dispatcher. */

setup.Careers.register("workshops", {
    getActive() {
        const state = setup.Workshops.ensure();
        const type = setup.Workshops.activeCareerType(state);
        if (!type) return null;
        const career = setup.Workshops.careerData(type, state).career;
        return { type, state, locationId: setup.Workshops.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(career.shifts) || 0 };
    },
    render(container, active) {
        setup.Workshops.renderWorkCareer(container, active.type);
    },
    conversationActions(person) {
        return setup.Workshops.workConversationActions(person);
    },
    resolveConversation(person, actionId) {
        return setup.Workshops.resolveWorkConversation(person, actionId);
    }
});
