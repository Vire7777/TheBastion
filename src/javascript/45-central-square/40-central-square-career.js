"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare.assignCareerTeam = function (careerType) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") {
        return [];
    }
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const rankKey = careerType === "courier" ? "courierGrade" : "marketGrade";
    const supervisor = careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();
    setup.CentralSquare.ensureWorkRanks();

    const occupations = careerType === "courier" ? ["courier"] : ["vendor"];
    let candidates = setup.NPC.ensurePopulation().filter(person => (
        person.alive && occupations.includes(person.occupation) && (!supervisor || person.id !== supervisor.id)
    ));
    candidates.sort((first, second) => {
        const rankDifference = (Number(first[rankKey]) || 0) - (Number(second[rankKey]) || 0);
        if (rankDifference !== 0) return rankDifference;
        return setup.Utils.stringHash(first.id) - setup.Utils.stringHash(second.id);
    });

    const selected = candidates.slice(0, careerType === "courier" ? 3 : 4);
    career.supervisorId = supervisor ? supervisor.id : null;
    career.teamIds = selected.map(person => person.id);
    [supervisor].concat(selected).filter(Boolean).forEach(person => {
        setup.CentralSquare.revealCoworker(person);
        setup.SocialActions.changeRelation(person, { familiarity: 5 });
    });
    return [supervisor].concat(selected).filter(Boolean);
};

setup.CentralSquare.spreadWorkWord = function (career, positive) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") {
        return;
    }
    const occupations = career === "courier" ? ["courier", "vendor"] : ["vendor", "courier", "artist"];
    const candidates = setup.NPC.ensurePopulation().filter(person => person.alive && occupations.includes(person.occupation));
    setup.Utils.shuffle(candidates).slice(0, 2).forEach(person => {
        setup.SocialActions.changeRelation(person, positive
            ? { familiarity: 2, respect: 1, trust: 1 }
            : { familiarity: 2, respect: -1, trust: -1 });
    });
};


setup.CentralSquare.relevantPastBonus = function (careerType) {
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : {};
    const background = String(character.publicBackground || character.background || "");
    const backgrounds = careerType === "courier"
        ? ["beyondWalls", "underclass", "formerBurner", "anotherBastion"]
        : ["underclass", "anotherBastion", "bandit", "exile"];
    const occupationBonus = setup.Careers.formerOccupationRecruitmentBonus(`central:${careerType}`);
    return occupationBonus + (backgrounds.includes(background) ? 2 : 0);
};

setup.CentralSquare.hireCareer = function (careerType, employer, options) {
    const state = setup.CentralSquare.ensure();
    const settings = options || {};
    if (!setup.CentralSquare.requireProcessedArrival()) {
        setup.CentralSquare.setResult("central.result.workLocked", {}, "bad");
        return false;
    }
    if (setup.Careers && typeof setup.Careers.canAcceptNewEmployment === "function" ? !setup.Careers.canAcceptNewEmployment() : setup.CentralSquare.activeCareerType(state)) {
        setup.CentralSquare.setResult("central.result.alreadyEmployed", {}, "bad");
        return false;
    }

    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    career.grade = 0;
    career.standing = Math.max(2, Number(career.standing) || 0);
    career.pendingPromotion = null;
    state.activeCareer = careerType;
    state.lastCareer = careerType;
    setup.CentralSquare.assignCareerTeam(careerType);
    setup.CentralSquare.syncEmployment(state);

    const supervisor = employer || (careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor());
    setup.SocialActions.changeRelation(supervisor, {
        familiarity: 5,
        trust: 3,
        respect: 2
    });
    const lead = setup.CentralSquare.careerLead(careerType);
    if (lead) {
        lead.discovered = true;
        lead.identified = true;
        lead.employerId = supervisor ? supervisor.id : lead.employerId;
        lead.applicationStage = "hired";
        lead.doubtQuestion = null;
    }
    if (!settings.silentResult) {
        setup.CentralSquare.setResult(
            careerType === "courier" ? "central.result.courierRegistered" : "central.result.marketHired",
            {},
            "good"
        );
    }
    return true;
};

setup.CentralSquare.recruitmentQuestionKey = function (careerType) {
    if (careerType === "courier") {
        const route = setup.CentralSquare.skill("navigation");
        const physical = Math.min(setup.CentralSquare.skill("agility"), setup.CentralSquare.skill("endurance"));
        if (route < 1) return "central.recruitment.doubt.courierRoute";
        if (physical < 1) return "central.recruitment.doubt.courierPhysical";
        return "central.recruitment.doubt.general";
    }
    const physical = Math.min(setup.CentralSquare.skill("strength"), setup.CentralSquare.skill("endurance"));
    if (physical < 1) return "central.recruitment.doubt.marketPhysical";
    return "central.recruitment.doubt.marketExperience";
};

setup.CentralSquare.rejectRecruitment = function (careerType, employer) {
    const lead = setup.CentralSquare.careerLead(careerType);
    if (lead) {
        lead.applicationStage = "refused";
        lead.refusalDay = Number(setup.WorldState.currentDay()) || 1;
        lead.doubtQuestion = null;
    }
    setup.SocialActions.changeRelation(employer, { familiarity: 2, trust: -1, respect: -1 });
    return {
        text: setup.t(`central.recruitment.refused.${careerType}`),
        endConversation: false
    };
};

setup.CentralSquare.beginJobApplication = function (careerType, employer) {
    const lead = setup.CentralSquare.careerLead(careerType);
    const grades = careerType === "courier" ? setup.CentralSquare.COURIER_GRADES : setup.CentralSquare.MARKET_GRADES;
    const grade = grades[0];
    if (!lead || !lead.discovered || !employer || employer.id !== lead.employerId) {
        return { text: setup.t("central.recruitment.noOpportunity") };
    }

    const urgency = Number(lead.urgency) || 0;
    const pastBonus = setup.CentralSquare.relevantPastBonus(careerType);
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(employer, {
            action: `centralHiring:${careerType}`,
            context: "work",
            difficulty: careerType === "courier" ? 9 : 7,
            /* Relation, reputation, presentation, condition, personality and
               relevant skills already belong to the global resolver. Only the
               employer's urgency and the player's pertinent past are added. */
            baseModifier: urgency + pastBonus,
            skills: grade.skills,
            randomRange: 6,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };

    const directAcceptanceChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(75, { scale: 0.75 })
        : 75;
    const directAcceptance = resolution.outcome === "exceptional"
        || (resolution.outcome === "success" && setup.Utils.randomInt(1, 100) <= directAcceptanceChance);
    if (directAcceptance) {
        setup.CentralSquare.hireCareer(careerType, employer, { silentResult: true });
        return { text: setup.t(`central.recruitment.accepted.${careerType}`) };
    }
    if (["success", "partial"].includes(resolution.outcome)) {
        lead.applicationStage = "doubt";
        lead.doubtQuestion = setup.CentralSquare.recruitmentQuestionKey(careerType);
        setup.SocialActions.changeRelation(employer, { familiarity: 2 });
        return { text: setup.t(lead.doubtQuestion) };
    }
    return setup.CentralSquare.rejectRecruitment(careerType, employer);
};

setup.CentralSquare.answerRecruitmentDoubt = function (careerType, employer, method) {
    const lead = setup.CentralSquare.careerLead(careerType);
    if (!lead || lead.applicationStage !== "doubt" || !employer || employer.id !== lead.employerId) {
        return { text: setup.t("central.recruitment.noOpportunity") };
    }
    if (method === "withdraw") {
        lead.applicationStage = "ready";
        lead.doubtQuestion = null;
        return { text: setup.t("central.recruitment.withdraw") };
    }

    const urgency = Number(lead.urgency) || 0;
    const pastBonus = setup.CentralSquare.relevantPastBonus(careerType);
    const grades = careerType === "courier" ? setup.CentralSquare.COURIER_GRADES : setup.CentralSquare.MARKET_GRADES;
    const grade = grades[0];
    let options;
    if (method === "persuade") {
        options = {
            action: `centralHiringFollowup:${careerType}:persuade`,
            context: "social",
            difficulty: 8,
            baseModifier: urgency,
            skills: { persuasion: 7, oratory: 3 },
            randomRange: 6,
            threshold: 0,
            slope: 2
        };
    } else if (method === "past" && pastBonus > 0) {
        options = {
            action: `centralHiringFollowup:${careerType}:past`,
            context: "work",
            difficulty: 7,
            baseModifier: urgency + pastBonus + 2,
            skills: null,
            randomRange: 5,
            threshold: 0,
            slope: 2
        };
    } else {
        options = {
            action: `centralHiringFollowup:${careerType}:trial`,
            context: "work",
            difficulty: 9,
            baseModifier: urgency + 2,
            skills: grade.skills,
            randomRange: 6,
            threshold: 0,
            slope: 2
        };
    }
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(employer, options)
        : { outcome: "failure", success: false };
    if (resolution.success || resolution.outcome === "partial") {
        setup.CentralSquare.hireCareer(careerType, employer, { silentResult: true });
        return { text: setup.t(`central.recruitment.acceptedAfterDoubt.${careerType}`) };
    }
    return setup.CentralSquare.rejectRecruitment(careerType, employer);
};

setup.CentralSquare.recruitmentConversationActions = function (person) {
    /* Career leads survive the market closing.  Only the day's casual jobs
       expire at that point, so a player who heard a name before closing must
       still be able to ask who that person is later on the square. */
    if (!person || Number(setup.WorldState.locationId()) !== setup.CentralSquare.LOCATION_ID) return [];
    const state = setup.CentralSquare.ensure();
    if (setup.CentralSquare.activeCareerType(state)
        || (setup.Careers && typeof setup.Careers.hasActive === "function" && setup.Careers.hasActive())) return [];
    const session = setup.NPC.currentConversationSession(person);
    const actions = [];

    ["market", "courier"].forEach(careerType => {
        const lead = setup.CentralSquare.careerLead(careerType);
        if (!lead || !lead.discovered || lead.applicationStage === "hired") return;
        const employer = setup.CentralSquare.careerEmployer(careerType);
        if (!employer) return;
        const closedKey = `centralEmployer:${careerType}`;

        if (lead.source === "rumour" && !lead.identified
            && !(session.closedTopics && session.closedTopics[closedKey])) {
            actions.push({
                id: `ask:${careerType}`,
                labelKey: "central.recruitment.askEmployer",
                variables: { name: setup.CentralSquare.fullName(employer) }
            });
            return;
        }
        if (person.id !== employer.id || !(lead.identified || lead.source === "observation")) return;
        if (lead.applicationStage === "ready" || lead.applicationStage === "none") {
            actions.push({
                id: `request:${careerType}`,
                labelKey: lead.source === "observation"
                    ? "central.recruitment.offerHelp"
                    : "central.recruitment.askForWork"
            });
        } else if (lead.applicationStage === "doubt") {
            actions.push({ id: `answer:${careerType}:persuade`, labelKey: "central.recruitment.answer.persuade" });
            if (setup.CentralSquare.relevantPastBonus(careerType) > 0) {
                actions.push({ id: `answer:${careerType}:past`, labelKey: "central.recruitment.answer.past" });
            }
            actions.push({ id: `answer:${careerType}:trial`, labelKey: "central.recruitment.answer.trial" });
            actions.push({ id: `answer:${careerType}:withdraw`, labelKey: "central.recruitment.answer.withdraw", cssClass: "is-cancel" });
        }
    });
    return actions;
};

setup.CentralSquare.resolveRecruitmentConversation = function (person, actionId) {
    const parts = String(actionId || "").split(":");
    const action = parts[0];
    const careerType = parts[1];
    const lead = setup.CentralSquare.careerLead(careerType);
    const employer = setup.CentralSquare.careerEmployer(careerType);
    if (!lead || !employer) return { text: setup.t("central.recruitment.noOpportunity") };

    if (action === "ask") {
        const session = setup.NPC.currentConversationSession(person);
        session.closedTopics = session.closedTopics || {};
        session.closedTopics[`centralEmployer:${careerType}`] = true;
        const score = setup.NPC.conversationDisposition(person, "name");
        if (score >= -5 && setup.CentralSquare.careerEmployerIsPresent(careerType)) {
            const knowledge = setup.NPC.ensureKnowledge(employer);
            knowledge.nameLevel = 2;
            knowledge.name = true;
            lead.identified = true;
            setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1 });
            if (person.id === employer.id) {
                return {
                    text: setup.t("central.recruitment.employerSelfLocated", {
                        name: setup.CentralSquare.fullName(employer)
                    })
                };
            }
            return {
                text: setup.t("central.recruitment.employerLocated", {
                    name: setup.CentralSquare.fullName(employer),
                    person: setup.NPC.physicalDescription(employer, true)
                })
            };
        }
        if (!setup.CentralSquare.careerEmployerIsPresent(careerType)) {
            return { text: setup.t("central.recruitment.employerAbsent", { name: setup.CentralSquare.fullName(employer) }) };
        }
        setup.SocialActions.changeRelation(person, { familiarity: 1, trust: -1 });
        return { text: setup.t("central.recruitment.employerUnknown", { name: setup.CentralSquare.fullName(employer) }) };
    }
    if (action === "request") return setup.CentralSquare.beginJobApplication(careerType, person);
    if (action === "answer") return setup.CentralSquare.answerRecruitmentDoubt(careerType, person, parts[2]);
    return { text: setup.t("central.recruitment.noOpportunity") };
};

setup.CentralSquare.marketPromotionRequirements = function (nextGrade) {
    /* A promotion is earned by mastering the work of the CURRENT grade. The
       next grade may introduce new responsibilities and skills, which can then
       be learned on shift or accelerated through books/training. */
    const requirements = {
        1: { shifts: 3, standing: 8, trust: 4, skills: { strength: 1, endurance: 1 } },
        2: { shifts: 9, standing: 22, trust: 12, skills: { instinct: 2, commerce: 2 } },
        3: { shifts: 18, standing: 42, trust: 25, skills: { commerce: 2, persuasion: 2, appraisal: 2 } },
        4: { shifts: 32, standing: 65, trust: 42, skills: { commerce: 3, intimidation: 3, appraisal: 3 } }
    };
    return requirements[nextGrade] || null;
};

setup.CentralSquare.workMarketShift = function (confirmed) {
    const state = setup.CentralSquare.ensure();
    const career = state.marketCareer;
    const grade = setup.CentralSquare.MARKET_GRADES[career.grade];
    if (!grade) {
        setup.CentralSquare.setResult("central.result.notMarketWorker", {}, "bad");
        return false;
    }
    if (setup.Careers.blockRepeatedWork(career, setup.CentralSquare.setResult, setup.CentralSquare.refresh)) return false;
    if (!setup.CentralSquare.canFitBeforeClose(grade.duration)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }

    const activitySettings = { ...grade.activity, skills: grade.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(grade.duration, activitySettings, () => setup.CentralSquare.workMarketShift(true))) {
        return false;
    }

    const supervisor = setup.CentralSquare.marketSupervisor();
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(supervisor, {
            action: "marketShift",
            context: "work",
            difficulty: 8 + (career.grade * 3),
            skills: grade.skills,
            professionalStanding: career.standing,
            randomRange: 5,
            threshold: 0,
            slope: 2
        })
        : { outcome: "failure", success: false };
    let pay = grade.salary;
    let commission = 0;

    setup.Careers.markWorkToday(career);
    const activityResult = setup.CentralSquare.advanceAction(grade.duration, activitySettings);
    state.lastCareer = "market";
    if (activityResult && activityResult.interrupted) {
        const interruptedPay = setup.Survival.interruptedPay(grade.salary, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + interruptedPay);
        career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
        setup.CentralSquare.syncEmployment(state);
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("central.action.workNow"),
            pay: interruptedPay
        });
    }
    career.shifts += 1;
    let receivedRations = 0;
    let receivedWater = 0;
    let settlement = null;

    if (["exceptional", "success"].includes(resolution.outcome)) {
        commission = grade.commission ? setup.Utils.randomInt(0, grade.commission) : 0;
        if (resolution.outcome === "exceptional" && grade.commission) commission = Math.min(grade.commission + 1, commission + 1);
        pay += commission;
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0, water: grade.water || 0 });
        pay = settlement.pay; receivedRations = settlement.ration; receivedWater = settlement.water;
        career.standing = setup.Utils.clamp(career.standing + (resolution.outcome === "exceptional" ? 4 : 3), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, {
            familiarity: 5,
            trust: resolution.outcome === "exceptional" ? 4 : 3,
            respect: resolution.outcome === "exceptional" ? 4 : 3
        });
        setup.CentralSquare.spreadWorkWord("market", true);
        setup.CentralSquare.setResult(receivedWater > 0 ? "central.result.marketShiftSuccessWithWater" : "central.result.marketShiftSuccess", { pay, commission, ration: receivedRations, water: receivedWater }, "good");
        if (setup.CentralSquare.maybeOfferPromotion("market")) {
            setup.CentralSquare.setResult("central.result.marketPromotionOffered", {
                pay,
                supervisor: supervisor ? setup.World.personName(supervisor) : setup.t("central.work.supervisorUnknown"),
                grade: setup.t(`central.market.grade.${career.pendingPromotion}`)
            }, "good");
        }
    } else if (resolution.outcome === "partial") {
        pay = Math.max(1, pay - 1);
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0, water: grade.water || 0 });
        pay = settlement.pay; receivedRations = settlement.ration; receivedWater = settlement.water;
        career.standing = setup.Utils.clamp(career.standing - 1, -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -1 });
        setup.CentralSquare.setResult(receivedWater > 0 ? "central.result.marketShiftPartialWithWater" : "central.result.marketShiftPartial", { pay, ration: receivedRations, water: receivedWater }, "neutral");
    } else {
        pay = Math.max(1, pay - (resolution.outcome === "disaster" ? 3 : 2));
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0, water: grade.water || 0 });
        pay = settlement.pay; receivedRations = settlement.ration; receivedWater = settlement.water;
        career.standing = setup.Utils.clamp(career.standing - (resolution.outcome === "disaster" ? 4 : 2), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, {
            familiarity: 4,
            affinity: resolution.outcome === "disaster" ? -2 : 0,
            trust: resolution.outcome === "disaster" ? -4 : -2,
            respect: resolution.outcome === "disaster" ? -3 : -2
        });
        setup.CentralSquare.spreadWorkWord("market", false);
        setup.CentralSquare.setResult(receivedWater > 0 ? "central.result.marketShiftFailureWithWater" : "central.result.marketShiftFailure", { pay, ration: receivedRations, water: receivedWater }, "bad");
    }

    setup.EconomicPressure.decorateSettlementResult(state, settlement);
    setup.Reputation.district.change(4, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);

    const learningReport = setup.Learning.grantWork(grade.skills);
    setup.Learning.decorateResult(state, learningReport);

    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...(grade.hazard || {}),
            outcome: resolution.outcome,
            difficulty: 8 + (career.grade * 3),
            skills: grade.skills,
            source: "marketCareer"
        })
        : null;
    if (injury) setup.Survival.decorateResultWithInjury(state, injury);
    setup.CentralSquare.syncEmployment(state);
    // A completed shift counts as worked even when the performance check failed.
    return true;
};

setup.CentralSquare.promotionRequirementsMet = function (careerType, requirements) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const shortfall = setup.CentralSquare.skillShortfall(requirements.skills);
    const requiredExperience = careerType === "courier"
        ? requirements.routes + (shortfall * 5)
        : requirements.shifts + (shortfall * 6);
    const currentExperience = careerType === "courier" ? career.routes : career.shifts;

    const requiredStandingKey = setup.Careers.requirementStandingKey(requirements.standing + (shortfall * 8));
    const currentStandingKey = setup.Careers.assessmentKey(career.standing);
    const supervisor = careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();
    return currentExperience >= requiredExperience
        && setup.Careers.assessmentRank(currentStandingKey) >= setup.Careers.assessmentRank(requiredStandingKey)
        /* Professional trust and respect can outweigh a poor personal affinity. */
        && setup.Careers.professionalRelationMeets(supervisor, requirements.trust);
};

setup.CentralSquare.maybeOfferPromotion = function (careerType) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const nextGrade = career.grade + 1;
    const requirements = careerType === "courier"
        ? setup.CentralSquare.courierPromotionRequirements(nextGrade)
        : setup.CentralSquare.marketPromotionRequirements(nextGrade);
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!requirements || career.pendingPromotion !== null) return false;
    if (day < (Number(career.promotionCooldownUntil) || 0)) return false;
    if (Number(career.promotionReviewDay) === day) return false;
    career.promotionReviewDay = day;
    if (!setup.CentralSquare.promotionRequirementsMet(careerType, requirements)) return false;

    const trust = setup.CentralSquare.supervisorTrust(careerType);
    const experience = careerType === "courier" ? career.routes : career.shifts;
    const requiredExperience = careerType === "courier" ? requirements.routes : requirements.shifts;
    const excessExperience = Math.max(0, experience - requiredExperience);
    const baseChance = setup.Utils.clamp(18 + Math.floor(career.standing / 3) + Math.floor(trust / 4) + (excessExperience * 2), 18, 82);
    const chance = setup.Difficulty.playerChance(baseChance, { scale: 0.75 });
    if (setup.CentralSquare.seededScore(`${careerType}PromotionOffer:${nextGrade}:${day}`) >= chance) {
        return false;
    }
    career.pendingPromotion = nextGrade;
    return true;
};

setup.CentralSquare.acceptPromotion = function (careerType) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const nextGrade = Number(career.pendingPromotion);
    const grades = careerType === "courier" ? setup.CentralSquare.COURIER_GRADES : setup.CentralSquare.MARKET_GRADES;
    if (!Number.isInteger(nextGrade) || !grades[nextGrade]) return false;

    career.grade = nextGrade;
    career.pendingPromotion = null;
    career.promotionCooldownUntil = 0;
    state.lastCareer = careerType;
    setup.CentralSquare.applyAuthority(careerType, nextGrade);
    setup.CentralSquare.syncEmployment(state);
    const supervisor = careerType === "courier" ? setup.CentralSquare.courierSupervisor() : setup.CentralSquare.marketSupervisor();
    setup.SocialActions.changeRelation(supervisor, { familiarity: 5, trust: 4, respect: 5 });

    const peers = setup.CentralSquare.careerPeople(careerType).filter(person => person && person.id !== career.supervisorId);
    const jealous = setup.Utils.pick(peers.filter(person => {
        const rank = careerType === "courier" ? Number(person.courierGrade) : Number(person.marketGrade);
        return rank >= nextGrade;
    }));
    if (jealous) {
        setup.SocialActions.changeRelation(jealous, { familiarity: 4, affinity: -3, jealousy: 8, resentment: 4 });
    }

    setup.CentralSquare.setResult(
        careerType === "courier" ? "central.result.courierPromoted" : "central.result.marketPromoted",
        { grade: setup.t(`central.${careerType === "courier" ? "courier" : "market"}.grade.${nextGrade}`) },
        "good"
    );
    return true;
};

setup.CentralSquare.declinePromotion = function (careerType) {
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    if (career.pendingPromotion === null) return false;
    career.pendingPromotion = null;
    career.promotionCooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 3;
    const supervisor = careerType === "courier" ? setup.CentralSquare.courierSupervisor() : setup.CentralSquare.marketSupervisor();
    setup.SocialActions.changeRelation(supervisor, { familiarity: 2, trust: -1 });
    setup.CentralSquare.setResult("central.result.promotionDeclined", {}, "neutral");
    return true;
};

setup.CentralSquare.courierPromotionRequirements = function (nextGrade) {
    const requirements = {
        1: { routes: 5, standing: 15, trust: 4, skills: { endurance: 1, agility: 1, navigation: 1 } },
        2: { routes: 14, standing: 35, trust: 18, skills: { commerce: 2, navigation: 2, agility: 2 } }
    };
    return requirements[nextGrade] || null;
};

setup.CentralSquare.workCourierRoute = function (confirmed) {
    const state = setup.CentralSquare.ensure();
    const career = state.courierCareer;
    const grade = setup.CentralSquare.COURIER_GRADES[career.grade];
    if (!grade) {
        setup.CentralSquare.setResult("central.result.notCourier", {}, "bad");
        return false;
    }
    if (setup.Careers.blockRepeatedWork(career, setup.CentralSquare.setResult, setup.CentralSquare.refresh)) return false;
    if (!setup.CentralSquare.canFitBeforeClose(grade.duration)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }

    const activitySettings = { ...grade.activity, skills: grade.skills };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(grade.duration, activitySettings, () => setup.CentralSquare.workCourierRoute(true))) {
        return false;
    }

    const supervisor = setup.CentralSquare.courierSupervisor();
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(supervisor, {
            action: "courierRoute",
            context: "work",
            /* Balance v0.3.93: 9 + 4/grade made a first route harder than any
             * entry post of the other trades. */
            difficulty: 6 + (career.grade * 4),
            skills: grade.skills,
            professionalStanding: career.standing,
            randomRange: 5,
            threshold: 0,
            slope: 2
        })
        : { outcome: "failure", success: false };
    setup.Careers.markWorkToday(career);
    const activityResult = setup.CentralSquare.advanceAction(grade.duration, activitySettings);
    state.lastCareer = "courier";
    if (activityResult && activityResult.interrupted) {
        const interruptedPay = setup.Survival.interruptedPay(grade.salary, activityResult);
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + interruptedPay);
        career.standing = setup.Utils.clamp(career.standing - (interruptedPay > 0 ? 1 : 3), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 3, trust: interruptedPay > 0 ? -1 : -3, respect: -2 });
        setup.CentralSquare.syncEmployment(state);
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t("central.action.workNow"),
            pay: interruptedPay
        });
    }
    career.routes += 1;
    let receivedRations = 0;
    let settlement = null;

    if (["exceptional", "success"].includes(resolution.outcome)) {
        let tips = setup.Utils.randomInt(0, grade.tips);
        if (resolution.outcome === "exceptional" && grade.tips) tips = Math.min(grade.tips + 1, tips + 1);
        let pay = grade.salary + tips;
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0 });
        pay = settlement.pay; receivedRations = settlement.ration;
        career.standing = setup.Utils.clamp(career.standing + (resolution.outcome === "exceptional" ? 4 : 3), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, {
            familiarity: 5,
            trust: resolution.outcome === "exceptional" ? 4 : 3,
            respect: resolution.outcome === "exceptional" ? 4 : 3
        });
        setup.CentralSquare.spreadWorkWord("courier", true);
        setup.CentralSquare.setResult("central.result.courierRouteSuccess", { pay, tips, ration: receivedRations }, "good");
        if (setup.CentralSquare.maybeOfferPromotion("courier")) {
            setup.CentralSquare.setResult("central.result.courierPromotionOffered", {
                pay,
                supervisor: supervisor ? setup.World.personName(supervisor) : setup.t("central.work.supervisorUnknown"),
                grade: setup.t(`central.courier.grade.${career.pendingPromotion}`)
            }, "good");
        }
    } else if (resolution.outcome === "partial") {
        let pay = Math.max(1, grade.salary - 1);
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0 });
        pay = settlement.pay; receivedRations = settlement.ration;
        career.standing = setup.Utils.clamp(career.standing - 1, -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, { familiarity: 4, trust: -1 });
        setup.CentralSquare.setResult("central.result.courierRoutePartial", { pay, ration: receivedRations }, "neutral");
    } else {
        let pay = Math.max(1, grade.salary - (resolution.outcome === "disaster" ? 3 : 2));
        settlement = setup.EconomicPressure.settleWage(pay, { locationId: setup.CentralSquare.LOCATION_ID, grade: career.grade, standing: career.standing, rations: grade.ration || 0 });
        pay = settlement.pay; receivedRations = settlement.ration;
        career.standing = setup.Utils.clamp(career.standing - (resolution.outcome === "disaster" ? 4 : 2), -100, 100);
        setup.SocialActions.changeWorkRelation(supervisor, {
            familiarity: 4,
            affinity: resolution.outcome === "disaster" ? -2 : 0,
            trust: resolution.outcome === "disaster" ? -4 : -2,
            respect: resolution.outcome === "disaster" ? -3 : -1
        });
        setup.CentralSquare.spreadWorkWord("courier", false);
        setup.CentralSquare.setResult("central.result.courierRouteFailure", { pay, ration: receivedRations }, "bad");
    }

    setup.EconomicPressure.decorateSettlementResult(state, settlement);
    setup.Reputation.district.change(4, ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[resolution.outcome] || 0);

    const learningReport = setup.Learning.grantWork(grade.skills);
    setup.Learning.decorateResult(state, learningReport);

    const injury = setup.Survival && typeof setup.Survival.maybeWorkInjury === "function"
        ? setup.Survival.maybeWorkInjury({
            ...(grade.hazard || {}),
            outcome: resolution.outcome,
            difficulty: 6 + (career.grade * 4),
            skills: grade.skills,
            source: "courierCareer"
        })
        : null;
    if (injury) setup.Survival.decorateResultWithInjury(state, injury);
    setup.CentralSquare.syncEmployment(state);
    // A completed shift counts as worked even when the performance check failed.
    return true;
};

setup.CentralSquare.resignCareer = function (careerType) {
    const state = setup.CentralSquare.ensure();
    if (setup.CentralSquare.activeCareerType(state) !== careerType) return false;
    const data = setup.CentralSquare.careerData(careerType, state);
    const supervisor = careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();
    setup.SocialActions.changeRelation(supervisor, { familiarity: 2, trust: -5, respect: -2 });
    data.career.grade = -1;
    data.career.pendingPromotion = null;
    data.career.supervisorId = null;
    data.career.teamIds = [];
    data.career.promotionCooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 5;
    data.career.standing = setup.Utils.clamp((Number(data.career.standing) || 0) - 8, -100, 100);
    state.activeCareer = null;
    state.lastCareer = "none";
    setup.CentralSquare.syncEmployment(state);
    setup.CentralSquare.setResult("central.result.resigned", {}, "neutral");
    return true;
};

setup.CentralSquare.workConversationActions = function (person) {
    if (Number(setup.WorldState.locationId()) !== setup.CentralSquare.LOCATION_ID || !person || person.alive === false) return [];
    const careerType = setup.CentralSquare.personWorkCareer(person);
    if (!careerType) return [];
    const role = setup.CentralSquare.personCareerRole(person, careerType);
    return setup.Careers.buildWorkConversationActions(person, role)
        .map(action => Object.assign({ careerType }, action));
};

setup.CentralSquare.resolveWorkConversation = function (person, actionId) {
    const careerType = setup.CentralSquare.personWorkCareer(person);
    if (!careerType) return { text: setup.t("central.workTalk.result.notCoworker") };
    const state = setup.CentralSquare.ensure();
    const career = careerType === "courier" ? state.courierCareer : state.marketCareer;
    const supervisor = careerType === "courier" ? setup.CentralSquare.courierSupervisor() : setup.CentralSquare.marketSupervisor();
    const role = setup.CentralSquare.personCareerRole(person, careerType);
    setup.Careers.markWorkConversationTopicClosed(person, actionId);
    const variables = {
        name: setup.World.personName(person),
        supervisor: supervisor ? setup.World.personName(supervisor) : setup.t("central.work.supervisorUnknown")
    };
    const resolve = (settings) => setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(person, Object.assign({
            context: "social",
            professionalStanding: career.standing,
            randomRange: 4,
            threshold: 0,
            slope: 2
        }, settings || {}))
        : { outcome: "partial", success: false };

    if (actionId === "workTalk") {
        const resolution = resolve({
            action: "workTalk",
            difficulty: role === "supervisor" ? 4 : (role === "subordinate" ? -2 : 1),
            skills: null
        });
        if (resolution.outcome === "exceptional") {
            setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: 1, trust: 2, respect: 2 });
        } else if (resolution.success) {
            setup.SocialActions.changeRelation(person, {
                familiarity: 3,
                trust: 1,
                respect: role === "subordinate" ? 2 : 1
            });
        } else if (resolution.outcome === "partial") {
            setup.SocialActions.changeRelation(person, { familiarity: 2, respect: 1 });
        } else {
            setup.SocialActions.changeRelation(person, {
                familiarity: 2,
                affinity: -1,
                respect: resolution.outcome === "disaster" ? -1 : 0
            });
        }
        return { text: setup.t(`central.workTalk.result.work.${role || "coworker"}`, variables) };
    }

    if (actionId === "complain") {
        const resolution = resolve({
            action: "complain",
            difficulty: role === "supervisor" ? 12 : 5,
            skills: null
        });
        if (role === "supervisor") {
            if (resolution.success) {
                setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 1, respect: 1 });
                return { text: setup.t("central.workTalk.result.complain.supervisorHeard", variables) };
            }
            setup.SocialActions.changeRelation(person, {
                familiarity: 2,
                affinity: -1,
                trust: resolution.outcome === "disaster" ? -3 : -2,
                respect: -1
            });
            career.standing = setup.Utils.clamp(career.standing - 1, -100, 100);
            return { text: setup.t("central.workTalk.result.complain.supervisor", variables) };
        }
        if (resolution.success) {
            setup.SocialActions.changeRelation(person, {
                familiarity: 3,
                affinity: resolution.outcome === "exceptional" ? 3 : 2,
                trust: resolution.outcome === "exceptional" ? 2 : 1
            });
            return { text: setup.t("central.workTalk.result.complain.shared", variables) };
        }
        setup.SocialActions.changeRelation(person, {
            familiarity: 2,
            affinity: resolution.outcome === "disaster" ? -2 : -1,
            trust: resolution.outcome === "disaster" ? -1 : 0,
            respect: -1
        });
        return { text: setup.t("central.workTalk.result.complain.rejected", variables) };
    }

    if (actionId === "badmouthBoss" && role !== "supervisor") {
        const resolution = resolve({
            action: "badmouthBoss",
            difficulty: 12,
            skills: { streetwise: 5, deception: 4, persuasion: 2 }
        });
        if (resolution.success) {
            setup.SocialActions.changeRelation(person, {
                familiarity: 3,
                affinity: resolution.outcome === "exceptional" ? 3 : 2,
                trust: resolution.outcome === "exceptional" ? 3 : 2,
                resentment: 2
            });
            return { text: setup.t("central.workTalk.result.badmouth.safe", variables) };
        }
        setup.SocialActions.changeRelation(person, {
            familiarity: 3,
            affinity: resolution.outcome === "disaster" ? -3 : -2,
            trust: resolution.outcome === "disaster" ? -4 : -3
        });
        if (supervisor) setup.SocialActions.changeRelation(supervisor, { familiarity: 2, trust: -3, respect: -2 });
        career.standing = setup.Utils.clamp(career.standing - 2, -100, 100);
        setup.CentralSquare.spreadWorkWord(careerType, false);
        return { text: setup.t("central.workTalk.result.badmouth.reported", variables) };
    }

    if (actionId === "praiseBoss" && role !== "supervisor") {
        const resolution = resolve({
            action: "praiseBoss",
            difficulty: 4,
            skills: { persuasion: 3, oratory: 3, streetwise: 2 }
        });
        const reportResolution = resolve({
            action: "spreadPraise",
            difficulty: 8,
            skills: null,
            includeAppearance: false,
            randomRange: 3
        });
        const receptive = resolution.success;
        const reachesSupervisor = reportResolution.success;
        if (receptive) {
            setup.SocialActions.changeRelation(person, {
                familiarity: 2,
                trust: resolution.outcome === "exceptional" ? 2 : 1,
                respect: 1
            });
        } else {
            setup.SocialActions.changeRelation(person, {
                familiarity: 2,
                affinity: resolution.outcome === "disaster" ? -2 : -1,
                jealousy: 2
            });
        }
        if (reachesSupervisor && supervisor) {
            setup.SocialActions.changeRelation(supervisor, {
                familiarity: 1,
                respect: reportResolution.outcome === "exceptional" ? 2 : 1
            });
        }
        return {
            text: setup.t(
                receptive
                    ? (reachesSupervisor ? "central.workTalk.result.praise.approvedReported" : "central.workTalk.result.praise.approved")
                    : (reachesSupervisor ? "central.workTalk.result.praise.cynicalReported" : "central.workTalk.result.praise.cynical"),
                variables
            )
        };
    }

    return { text: setup.t("central.workTalk.result.notCoworker") };
};

setup.Careers.register("central", {
    getActive() {
        const state = setup.CentralSquare.ensure();
        const type = setup.CentralSquare.activeCareerType(state);
        if (!type) return null;
        const career = setup.CentralSquare.activeCareer(state);
        return { type, state, locationId: setup.CentralSquare.LOCATION_ID, grade: Number(career.grade) || 0, shifts: Number(type === "courier" ? career.routes : career.shifts) || 0 };
    },
    render(container, active) {
        setup.CentralSquare.renderWorkCareer(container, active.type);
    },
    conversationActions(person) {
        return setup.CentralSquare.workConversationActions(person);
    },
    resolveConversation(person, actionId) {
        return setup.CentralSquare.resolveWorkConversation(person, actionId);
    }
});

/* Conversation extension: career leads discovered on the Central Square. */
setup.ConversationProviders.register({
    id: "centralSquareRecruitment",
    priority: 80,
    actionGroups(person) {
        const recruitmentActions = setup.CentralSquare.recruitmentConversationActions(person);
        if (!recruitmentActions.length) return [];
        return [{
            headingKey: "central.recruitment.category",
            actions: recruitmentActions.map(action => ({
                id: `centralSquareRecruitment:${action.id}`,
                labelKey: action.labelKey,
                variables: action.variables,
                cssClass: action.cssClass || "is-discussion"
            }))
        }];
    },
    resolveAction(person, actionId) {
        const prefix = "centralSquareRecruitment:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.CentralSquare.resolveRecruitmentConversation(person, String(actionId).slice(prefix.length));
    }
});
