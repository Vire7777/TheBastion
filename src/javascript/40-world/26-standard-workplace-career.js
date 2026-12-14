"use strict";

/* Shared plumbing for standard workplace careers. */
/* -------------------------------------------------------------------------
 * Standard workplace helpers
 *
 * Workshops and Mycelium Works share the same career plumbing. Districts
 * provide only their data/text hooks; this service owns hiring, team
 * assignment, promotion review and generic work conversations/UI.
 * ---------------------------------------------------------------------- */
setup.Careers.formatHours = function (minutes) {
    const hours = Math.floor(Number(minutes) / 60);
    const remainder = Number(minutes) % 60;
    return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
};

/* Skill check for the standard trades, which ask a level in every skill of
 * the current post. Balance v0.3.93: one of those skills may still be one
 * level short - the last post brings a new skill that work alone could not
 * raise in time, and the other skills already prove the worker. */
setup.Careers.postSkillsReady = function (skills, level, skillValue) {
    const ids = Array.isArray(skills) ? skills : [];
    const need = Number(level) || 0;
    const values = ids.map(id => Number(skillValue(id)) || 0);
    return values.every(value => value >= need - 1) && values.filter(value => value < need).length <= 1;
};

setup.Careers.standardPromotionRequirements = function (nextGrade) {
    return [null,
        /* First promotion: the supervisor must not be hostile, but need not
           like the newcomer. A cold first impression otherwise blocked the
           entry grade for good, whatever the work (benchmarks v0.3.93). */
        { shifts: 4, standing: 6, trust: -10, skills: 1 },
        { shifts: 10, standing: 16, trust: 5, skills: 2 },
        /* Balance v0.3.93: skills 3 and 4 in every skill of the post took
           far longer than the 50 days a steady worker needs to reach the top
           of a trade. Level 2, then 3, keeps study necessary. */
        { shifts: 18, standing: 30, trust: 12, skills: 2 },
        { shifts: 30, standing: 48, trust: 20, skills: 3 }
    ][nextGrade] || null;
};

setup.Careers.createStandardTeamAssignment = function (config) {
    const settings = config || {};
    return function (type) {
        const state = settings.ensureState();
        const data = settings.careerData(type, state);
        if (typeof settings.ensureRanks === "function") settings.ensureRanks();
        const supervisor = settings.supervisor(type);
        const rankKey = settings.rankKey(type);
        const occupations = settings.occupations(type);
        const candidates = settings.allWorkers(occupations)
            .filter(person => !supervisor || person.id !== supervisor.id)
            .sort((a, b) => (Number(a[rankKey]) || 0) - (Number(b[rankKey]) || 0) || setup.Utils.stringHash(a.id) - setup.Utils.stringHash(b.id));
        const selected = candidates.slice(0, Math.max(1, Number(settings.teamSize) || 4));
        data.career.supervisorId = supervisor ? supervisor.id : null;
        data.career.teamIds = selected.map(person => person.id);
        [supervisor].concat(selected).filter(Boolean).forEach(person => {
            if (typeof settings.revealCoworker === "function") settings.revealCoworker(person);
            if (typeof settings.changeRelation === "function") settings.changeRelation(person, { familiarity: 5 });
        });
        return [supervisor].concat(selected).filter(Boolean);
    };
};

setup.Careers.createStandardCareerLifecycle = function (config) {
    const settings = config || {};
    const lifecycle = {};
    lifecycle.personCareer = function (person) {
        const state = settings.ensureState();
        const active = settings.activeCareerType(state);
        return active && settings.personRole(person, active) ? active : null;
    };
    lifecycle.applyCareer = function (type) {
        const state = settings.ensureState();
        if (!setup.Careers.canAcceptNewEmployment()) {
            settings.setResult(settings.alreadyEmployedKey, {}, "bad");
            return false;
        }
        const data = settings.careerData(type, state);
        const recruitmentKey = typeof settings.recruitmentKey === "function" ? settings.recruitmentKey(type) : settings.recruitmentKey;
        const pastBonus = recruitmentKey ? setup.Careers.formerOccupationRecruitmentBonus(recruitmentKey) : 0;
        data.career.grade = 0;
        data.career.standing = Math.max(2, Number(data.career.standing) || 0) + Math.floor(pastBonus / 3);
        data.career.pendingPromotion = null;
        state[settings.activeCareerField || "activeCareer"] = type;
        settings.assignTeam(type);
        settings.syncEmployment(state);
        settings.changeRelation(settings.supervisor(type), {
            familiarity: 5,
            trust: 3 + Math.floor(pastBonus / 6),
            respect: 2 + Math.floor(pastBonus / 4)
        });
        settings.setResult(settings.hiredKey(type), {}, "good");
        return true;
    };
    lifecycle.maybeOfferPromotion = function (type) {
        const data = settings.careerData(type);
        const career = data.career;
        const nextGrade = career.grade + 1;
        const requirements = settings.promotionRequirements(type, nextGrade);
        const day = Number(setup.WorldState.currentDay()) || 1;
        if (!requirements || career.pendingPromotion !== null || day < Number(career.promotionCooldownUntil || 0)) return false;
        if (Number(career.promotionReviewDay) === day) return false;
        career.promotionReviewDay = day;
        if (!settings.requirementsMet(type, requirements)) return false;
        const supervisor = settings.supervisor(type);
        const trust = supervisor ? Number((supervisor.playerRelation || {}).trust) || 0 : 0;
        const excess = Math.max(0, career.shifts - requirements.shifts);
        const baseChance = setup.Utils.clamp(18 + Math.floor(career.standing / 3) + Math.floor(trust / 4) + excess * 2, 18, 82);
        const chance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(baseChance)
            : baseChance;
        if (setup.Utils.randomInt(1, 100) > chance) return false;
        career.pendingPromotion = nextGrade;
        return true;
    };
    lifecycle.acceptPromotion = function (type) {
        const data = settings.careerData(type);
        const next = Number(data.career.pendingPromotion);
        if (!Number.isInteger(next) || !data.grades[next]) return false;
        data.career.grade = next;
        data.career.pendingPromotion = null;
        data.career.promotionCooldownUntil = 0;
        settings.syncEmployment(settings.ensureState());
        settings.changeRelation(settings.supervisor(type), { familiarity: 4, trust: 4, respect: 5 });
        settings.setResult(settings.promotedKey, { grade: setup.t(`${data.gradePrefix}.${next}`) }, "good");
        return true;
    };
    lifecycle.declinePromotion = function (type) {
        const data = settings.careerData(type);
        if (data.career.pendingPromotion === null) return false;
        data.career.pendingPromotion = null;
        data.career.promotionCooldownUntil = (Number(setup.WorldState.currentDay()) || 1) + 3;
        settings.changeRelation(settings.supervisor(type), { familiarity: 2, trust: -1 });
        settings.setResult(settings.promotionDeclinedKey, {}, "neutral");
        return true;
    };
    return lifecycle;
};

setup.Careers.createStandardWorkConversation = function (config) {
    const settings = config || {};
    const actions = function (person) {
        if (Number(setup.WorldState.locationId()) !== Number(settings.locationId) || !person || person.alive === false) return [];
        const type = settings.personCareer(person);
        if (!type) return [];
        return setup.Careers.buildWorkConversationActions(person, settings.personRole(person, type));
    };
    const resolveAction = function (person, actionId) {
        const type = settings.personCareer(person);
        if (!type) return { text: setup.t("central.workTalk.result.notCoworker") };
        const data = settings.careerData(type);
        const career = data.career;
        const supervisor = settings.supervisor(type);
        const role = settings.personRole(person, type);
        setup.Careers.markWorkConversationTopicClosed(person, actionId);
        const variables = {
            name: setup.World.encounterName(person),
            supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t(settings.unknownEmployerKey)
        };
        const resolve = extra => setup.InteractionResolution.resolve(person, Object.assign({
            context: "social",
            professionalStanding: career.standing,
            randomRange: 4,
            threshold: 0,
            slope: 2
        }, extra || {}));
        if (actionId === "workTalk") {
            const result = resolve({ action: "workTalk", difficulty: role === "supervisor" ? 4 : role === "subordinate" ? -2 : 1 });
            settings.changeRelation(person, result.success
                ? { familiarity: 3, trust: 1, respect: role === "subordinate" ? 2 : 1 }
                : { familiarity: 2, affinity: -1 });
            return { text: setup.t(`central.workTalk.result.work.${role || "coworker"}`, variables) };
        }
        if (actionId === "complain") {
            const result = resolve({ action: "complain", difficulty: role === "supervisor" ? 12 : 5 });
            if (role === "supervisor") {
                if (result.success) {
                    settings.changeRelation(person, { familiarity: 3, trust: 1, respect: 1 });
                    return { text: setup.t("central.workTalk.result.complain.supervisorHeard", variables) };
                }
                settings.changeRelation(person, { familiarity: 2, affinity: -1, trust: -2, respect: -1 });
                career.standing = setup.Utils.clamp(career.standing - 1, -100, 100);
                return { text: setup.t("central.workTalk.result.complain.supervisor", variables) };
            }
            if (result.success) {
                settings.changeRelation(person, { familiarity: 3, affinity: 2, trust: 1 });
                return { text: setup.t("central.workTalk.result.complain.shared", variables) };
            }
            settings.changeRelation(person, { familiarity: 2, affinity: -1, respect: -1 });
            return { text: setup.t("central.workTalk.result.complain.rejected", variables) };
        }
        if (actionId === "badmouthBoss" && role !== "supervisor") {
            const result = resolve({ action: "badmouthBoss", difficulty: 12, skills: { streetwise: 5, deception: 4, persuasion: 2 } });
            if (result.success) {
                settings.changeRelation(person, { familiarity: 3, affinity: 2, trust: 2, resentment: 2 });
                return { text: setup.t("central.workTalk.result.badmouth.safe", variables) };
            }
            settings.changeRelation(person, { familiarity: 3, affinity: -2, trust: -3 });
            settings.changeRelation(supervisor, { familiarity: 2, trust: -3, respect: -2 });
            career.standing = setup.Utils.clamp(career.standing - 2, -100, 100);
            return { text: setup.t("central.workTalk.result.badmouth.reported", variables) };
        }
        if (actionId === "praiseBoss" && role !== "supervisor") {
            const result = resolve({ action: "praiseBoss", difficulty: 4, skills: { persuasion: 3, oratory: 3, streetwise: 2 } });
            const reported = resolve({ action: "spreadPraise", difficulty: 8, includeAppearance: false, randomRange: 3 });
            if (result.success) settings.changeRelation(person, { familiarity: 2, trust: 1, respect: 1 });
            else settings.changeRelation(person, { familiarity: 2, affinity: -1, jealousy: 2 });
            if (reported.success) settings.changeRelation(supervisor, { familiarity: 1, respect: 1 });
            return { text: setup.t(result.success
                ? (reported.success ? "central.workTalk.result.praise.approvedReported" : "central.workTalk.result.praise.approved")
                : (reported.success ? "central.workTalk.result.praise.cynicalReported" : "central.workTalk.result.praise.cynical"), variables) };
        }
        return { text: setup.t("central.workTalk.result.notCoworker") };
    };
    return { actions, resolveAction };
};

setup.Careers.renderStandardRequirementList = function (container, type, requirements, config) {
    const settings = config || {};
    const shortfall = settings.skillShortfall(requirements.skills);
    const list = document.createElement("ul");
    list.className = "central-requirements";
    const add = text => {
        const item = document.createElement("li");
        item.textContent = text;
        list.appendChild(item);
    };
    add(setup.t(`${settings.prefix}.requirement.shifts`, { value: requirements.shifts + shortfall * 6 }));
    add(setup.t(`${settings.prefix}.requirement.standing`, {
        state: setup.t(`central.requirement.standingState.${setup.Careers.requirementStandingKey(requirements.standing + shortfall * 8)}`)
    }));
    add(setup.t("careers.requirement.professional", { value: requirements.trust }));
    Object.entries(requirements.skills || {}).forEach(([id, level]) => {
        add(setup.t(`${settings.prefix}.requirement.skill`, { skill: setup.t(`skill.${id}.name`, {}, id), value: level }));
    });
    if (shortfall > 0) add(setup.t(`${settings.prefix}.requirement.alternative`));
    container.appendChild(list);
};

setup.Careers.renderStandardWorkPerson = function (container, person, type, config) {
    const settings = config || {};
    const role = settings.personRole(person, type);
    const card = document.createElement("article");
    card.className = `work-person-card is-${role || "coworker"}`;
    const title = document.createElement("h4");
    title.textContent = setup.World.encounterName(person);
    const rank = document.createElement("p");
    rank.className = "work-person-rank";
    rank.textContent = `${setup.t(`central.work.role.${role || "coworker"}`)} — ${settings.workRankLabel(person, type)}`;
    const relation = document.createElement("p");
    relation.className = "work-person-relation";
    relation.textContent = setup.t("central.work.relations", { relation: setup.NPC.playerRelationLabel(person) });
    card.append(title, rank, relation);
    const present = Number(setup.WorldState.locationId()) === Number(settings.locationId)
        && person.state && Number(person.state.currentLocation) === Number(settings.locationId);
    const availability = present ? setup.NPC.conversationAvailability(person) : { available: false };
    if (availability.available) {
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        settings.addButton(actions, setup.t("central.work.talk"), () => setup.GameModal.openConversation(person.id));
        card.appendChild(actions);
    }
    container.appendChild(card);
};

setup.Careers.renderStandardWorkCareer = function (content, type, config) {
    const settings = config || {};
    const data = settings.careerData(type);
    const career = data.career;
    const grade = data.grades[career.grade];
    if (!grade) return;
    const supervisor = settings.supervisor(type);
    const makeSection = (title, className) => {
        const section = document.createElement("section");
        section.className = `record-modal-section work-info-card ${className || ""}`.trim();
        const heading = document.createElement("h3");
        heading.textContent = title;
        section.appendChild(heading);
        content.appendChild(section);
        return section;
    };
    const addDetail = (dl, label, value) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        dl.append(dt, dd);
    };
    const overview = makeSection(setup.t(`${settings.prefix}.work.${type}.title`), "work-card-overview");
    const details = document.createElement("dl");
    details.className = "record-modal-details work-record-details";
    addDetail(details, setup.t("central.work.grade"), setup.t(`${data.gradePrefix}.${career.grade}`));
    addDetail(details, setup.t("central.work.daysWorked"), String(career.shifts));
    addDetail(details, setup.t("central.work.assessment"), setup.t(`central.work.assessment.${setup.Careers.assessmentKey(career.standing)}`));
    addDetail(details, setup.t("central.work.supervisorTrust"), supervisor ? setup.NPC.playerRelationLabel(supervisor) : setup.t("ui.unknown"));
    overview.appendChild(details);
    const terms = makeSection(setup.t("central.work.termsTitle"), "work-card-terms");
    const termsDl = document.createElement("dl");
    termsDl.className = "record-modal-details work-record-details";
    addDetail(termsDl, setup.t("central.work.basePay"), `${grade.salary} ${setup.t("central.tokens")}`);
    addDetail(termsDl, setup.t("central.work.serviceLength"), settings.formatHours(grade.duration));
    addDetail(termsDl, setup.t("central.work.ration"), String(grade.ration || 0));
    terms.appendChild(termsDl);
    const skills = makeSection(setup.t("central.work.importantSkills"), "work-card-skills");
    const skillList = document.createElement("ul");
    skillList.className = "central-requirements";
    grade.skills.forEach(id => {
        const item = document.createElement("li");
        item.textContent = setup.t("central.work.skillCurrent", { skill: setup.t(`skill.${id}.name`, {}, id), value: settings.skill(id) });
        skillList.appendChild(item);
    });
    skills.appendChild(skillList);
    const advancement = makeSection(setup.t("central.work.advancement"), "work-card-advancement");
    const nextGrade = career.grade + 1;
    const requirements = settings.promotionRequirements(type, nextGrade);
    if (requirements && data.grades[nextGrade]) {
        const next = document.createElement("p");
        next.textContent = setup.t("central.work.nextGrade", { grade: setup.t(`${data.gradePrefix}.${nextGrade}`) });
        advancement.appendChild(next);
        settings.renderRequirementList(advancement, type, requirements);
    } else {
        const top = document.createElement("p");
        top.textContent = setup.t("central.work.topGrade");
        advancement.appendChild(top);
    }
    if (career.pendingPromotion !== null) {
        const offer = makeSection(setup.t("central.work.offerTitle"), "work-card-offer");
        const text = document.createElement("p");
        text.textContent = setup.t("central.work.promotionOffer", {
            supervisor: supervisor ? setup.World.encounterName(supervisor) : setup.t(settings.unknownEmployerKey),
            grade: setup.t(`${data.gradePrefix}.${career.pendingPromotion}`)
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        settings.addButton(actions, setup.t("central.work.acceptPromotion"), () => {
            settings.acceptPromotion(type);
            setup.Work.open();
        }, { className: "is-highlighted" });
        settings.addButton(actions, setup.t("central.work.declinePromotion"), () => {
            settings.declinePromotion(type);
            setup.Work.open();
        });
        offer.append(text, actions);
    }
    const team = makeSection(setup.t("central.work.team"), "work-card-team");
    const grid = document.createElement("div");
    grid.className = "work-team-grid";
    settings.careerPeople(type).forEach(person => settings.renderWorkPerson(grid, person, type));
    team.appendChild(grid);
};
