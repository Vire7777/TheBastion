"use strict";

/*
 * SOUPIR: The Bastion
 * First housing assignment, lower-district arrival text and player home.
 *
 * The assigned roommate is drawn from the persistent population. The doctor,
 * their opinion of that resident and the offered accommodation remain stable
 * for the whole game.
 */
setup.Housing = setup.Housing || {};

setup.Housing.OFFICIAL_WEEKLY_RENT = Object.freeze({ shared: 12, private: 7 });
setup.Housing.OFFICIAL_FREE_DAYS = 7;
/* Two weeks of unpaid rent after the first missed instalment triggers eviction.
 * The debt remains in the player record, so moving cannot erase it. */
setup.Housing.EVICTION_GRACE_DAYS = 14;

setup.Housing.closeRentalContract = function (housing) {
    const debt = Math.max(0, Math.floor(Number(housing.billing?.arrears) || 0));
    if (debt) setup.PlayerState.set("housingEvictionDebt", setup.Housing.evictionDebt() + debt);
    housing.billing = setup.Housing.defaultBilling();
    housing.landlordId = null;
    housing.offerId = null;
    housing.source = "official";
};
setup.Housing.defaultBilling = function () {
    return {
        mode: "none",
        rate: 0,
        periodDays: 0,
        nextDueDay: 0,
        freeUntilDay: 0,
        arrears: 0,
        overdueSinceDay: 0,
        lastPaidDay: 0,
        serviceType: null,
        serviceMinutes: 0,
        serviceDue: false,
        serviceDueSinceDay: 0
    };
};

setup.Housing.languageCopy = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.Housing.copy[language] || setup.Housing.copy.en;
};

setup.Housing.format = function (text, values) {
    return setup.Utils.interpolate(text, values);
};

setup.Housing.ensure = function () {
    const defaults = {
        assigned: false,
        type: "none",
        locationId: 10,
        roommateId: null,
        doctorId: setup.PlayerState.get("housingDoctorId", null),
        condition: 0,
        comfort: 0,
        privacy: 0,
        tenure: "assigned",
        propertyId: null,
        rooms: 1,
        registryCondition: 0,
        repairs: [],
        source: "none",
        offerId: null,
        landlordId: null,
        riskProfile: "standard",
        billing: setup.Housing.defaultBilling()
    };
    const housing = setup.PlayerState.ensureObject("playerHousing", defaults);
    Object.entries(defaults).forEach(([key, value]) => {
        if (housing[key] === undefined) housing[key] = Array.isArray(value) ? [] : value;
    });

    housing.assigned = Boolean(housing.assigned);
    housing.type = ["shared", "private"].includes(housing.type) ? housing.type : "none";
    housing.locationId = [10, 13].includes(Number(housing.locationId)) ? Number(housing.locationId) : 10;
    housing.tenure = ["owned", "assigned", "rented", "hotel", "service"].includes(housing.tenure) ? housing.tenure : "assigned";
    housing.propertyId = housing.propertyId || null;
    housing.source = String(housing.source || (housing.assigned ? "official" : "none"));
    housing.offerId = housing.offerId || null;
    housing.landlordId = housing.landlordId || null;
    housing.riskProfile = String(housing.riskProfile || "standard");
    housing.billing = housing.billing && typeof housing.billing === "object" ? housing.billing : setup.Housing.defaultBilling();
    setup.Utils.ensureDefaults(housing.billing, setup.Housing.defaultBilling());
    housing.billing.mode = ["none", "weekly", "nightly", "service"].includes(housing.billing.mode) ? housing.billing.mode : "none";
    housing.billing.rate = Math.max(0, Math.round(Number(housing.billing.rate) || 0));
    housing.billing.periodDays = Math.max(0, Math.round(Number(housing.billing.periodDays) || 0));
    housing.billing.nextDueDay = Math.max(0, Math.round(Number(housing.billing.nextDueDay) || 0));
    housing.billing.freeUntilDay = Math.max(0, Math.round(Number(housing.billing.freeUntilDay) || 0));
    housing.billing.arrears = Math.max(0, Math.round(Number(housing.billing.arrears) || 0));
    housing.billing.overdueSinceDay = Math.max(0, Math.round(Number(housing.billing.overdueSinceDay) || 0));
    housing.billing.lastPaidDay = Math.max(0, Math.round(Number(housing.billing.lastPaidDay) || 0));
    housing.billing.serviceType = housing.billing.serviceType || null;
    housing.billing.serviceMinutes = Math.max(0, Math.round(Number(housing.billing.serviceMinutes) || 0));
    housing.billing.serviceDue = Boolean(housing.billing.serviceDue);
    housing.billing.serviceDueSinceDay = Math.max(0, Math.round(Number(housing.billing.serviceDueSinceDay) || 0));
    if (housing.assigned && housing.tenure === "owned" && housing.propertyId && housing.billing.mode !== "none") setup.Housing.closeRentalContract(housing);
    housing.rooms = Math.max(1, Number(housing.rooms) || (housing.type === "shared" ? 2 : 1));
    housing.registryCondition = Math.max(0, Number(housing.registryCondition) || Number(housing.condition) || 0);
    housing.roommateId = housing.type === "shared"
        ? (housing.roommateId || setup.PlayerState.get("housingRoommateId", null))
        : null;
    housing.doctorId = housing.doctorId || setup.PlayerState.get("housingDoctorId", null);
    housing.repairs = Array.isArray(housing.repairs) ? housing.repairs : [];

    if (housing.assigned && ["shared", "private"].includes(housing.type)) {
        setup.WorldState.setHousingStatus(housing.type);
    } else if (!["shared", "private"].includes(setup.WorldState.housingStatus())) {
        setup.WorldState.setHousingStatus("none");
    }

    /* Expansion state is normalized by the Housing subsystem itself once the
       expansion module has loaded.  This keeps setup.Housing.ensure as a
       single owned function instead of replacing/wrapping it from another file. */
    return typeof setup.Housing.ensureExpansion === "function"
        ? setup.Housing.ensureExpansion(housing)
        : housing;
};

setup.Housing.population = function () {
    if (setup.NPC && typeof setup.NPC.ensurePopulation === "function") {
        return setup.NPC.ensurePopulation();
    }
    return Array.isArray(setup.NPCState.population()) ? setup.NPCState.population() : [];
};

setup.Housing.ensureDoctorPerception = function (doctor) {
    if (!doctor) {
        return { doctorId: null, tone: "wary", score: -7, adviceIndex: 0 };
    }

    if (setup.NPC && typeof setup.NPC.ensureInitialPlayerPerception === "function") {
        setup.NPC.ensureInitialPlayerPerception(doctor);
    }

    doctor.playerRelation = doctor.playerRelation || {
        familiarity: 0,
        affinity: 0,
        trust: 0,
        respect: 0,
        fear: 0
    };
    doctor.playerRelation.familiarity = Math.max(4, Number(doctor.playerRelation.familiarity) || 0);

    const current = setup.NPC && typeof setup.NPC.currentPlayerPerception === "function"
        ? setup.NPC.currentPlayerPerception(doctor)
        : { score: -7, tone: "wary" };
    const initial = doctor.initialPlayerPerception || {};
    const stored = setup.PlayerState.get("housingDoctorPerception", null);
    const storedChoiceIndex = stored && stored.doctorId === doctor.id
        ? Number(stored.passageIndex ?? stored.adviceIndex)
        : NaN;
    const passageIndex = Number.isFinite(storedChoiceIndex)
        ? storedChoiceIndex
        : setup.RNG.int(0, 19, "housing-details");
    const storedOpeningIndex = stored && stored.doctorId === doctor.id
        ? Number(stored.openingIndex)
        : NaN;
    const openingIndex = Number.isFinite(storedOpeningIndex)
        ? storedOpeningIndex
        : setup.RNG.int(0, 19, "housing-details");

    const perception = {
        doctorId: doctor.id,
        tone: current.tone,
        score: current.score,
        baseTone: initial.baseTone || current.tone,
        modifiers: initial.modifiers || {},
        source: initial.source || "globalPopulation",
        openingIndex,
        passageIndex,
        adviceIndex: passageIndex
    };
    setup.PlayerState.set("housingDoctorPerception", perception);
    return perception;
};

setup.Housing.doctorOpeningSegments = function () {
    const doctor = setup.Housing.doctor();
    const perception = setup.Housing.ensureDoctorPerception(doctor);
    const copy = setup.Housing.languageCopy();
    const options = copy.doctorOpenings[perception.tone] || copy.doctorOpenings.wary;
    const index = Number(perception.openingIndex) || 0;
    const passage = (options[index % options.length] || options[0] || []).slice();
    const segments = passage.map((line, lineIndex) => ({
        text: line,
        /* Each opening follows the same structure: two narrative lines,
           two uninterrupted lines spoken by the doctor, one narrative line,
           then the doctor's question. */
        dialogue: lineIndex === 2 || lineIndex === 3 || lineIndex === passage.length - 1
    }));
    const ambient = Array.isArray(copy.ambientOpenings) && copy.ambientOpenings.length > 0
        ? copy.ambientOpenings[index % copy.ambientOpenings.length]
        : "";
    if (ambient && segments.length > 1) {
        segments.splice(segments.length - 1, 0, { text: ambient, dialogue: false });
    }
    return segments;
};

setup.Housing.doctorChoiceSegments = function () {
    const doctor = setup.Housing.doctor();
    const perception = setup.Housing.ensureDoctorPerception(doctor);
    const copy = setup.Housing.languageCopy();
    const options = copy.choicePassages[perception.tone] || copy.choicePassages.wary;
    const index = Number(perception.passageIndex ?? perception.adviceIndex) || 0;
    const passage = (options[index % options.length] || options[0] || []).slice();
    const segments = passage.map((line, lineIndex) => ({
        text: line,
        /* The first line is narration.  Everything after it is one continuous
           answer from the doctor, including the opinion about the roommate. */
        dialogue: lineIndex > 0
    }));
    const ambient = Array.isArray(copy.ambientChoices) && copy.ambientChoices.length > 0
        ? copy.ambientChoices[index % copy.ambientChoices.length]
        : "";
    if (ambient && segments.length > 1) {
        segments.splice(1, 0, { text: ambient, dialogue: true });
    }
    return segments;
};

setup.Housing.stripOuterDialogueQuotes = function (text) {
    return String(text || "")
        .replace(/^\s*[«“\"]\s*/, "")
        .replace(/\s*[»”\"]\s*$/, "");
};

setup.Housing.doctor = function () {
    setup.Housing.ensure();
    const population = setup.Housing.population();
    let doctor = setup.NPC && typeof setup.NPC.personById === "function"
        ? setup.NPC.personById(setup.PlayerState.get("housingDoctorId", null))
        : population.find(person => person.id === setup.PlayerState.get("housingDoctorId", null));

    if (!doctor || !doctor.alive || doctor.occupation !== "medic") {
        const candidates = population.filter(person => person.alive && person.age >= 18 && person.occupation === "medic");
        const present = candidates.filter(person => Number(person.state && person.state.currentLocation) === 3);
        const pool = present.length > 0 ? present : candidates;
        doctor = pool.length > 0 ? setup.RNG.pick(pool, "housing-doctor") : null;
    }

    if (doctor) {
        setup.PlayerState.set("housingDoctorId", doctor.id);
        setup.Housing.ensure().doctorId = doctor.id;
        if (setup.NPC && typeof setup.NPC.ensureKnowledge === "function") {
            const knowledge = setup.NPC.ensureKnowledge(doctor);
            knowledge.occupationLevel = 2;
            knowledge.occupation = true;
        }
        setup.Housing.ensureDoctorPerception(doctor);
    }

    return doctor;
};

setup.Housing.eligibleRoommates = function () {
    const population = setup.Housing.population();
    const doctor = setup.Housing.doctor();
    const householdMembers = householdId => population.filter(person => person.householdId === householdId);

    const strict = population.filter(person => {
        if (!person.alive || person.age < 18 || person.isMinor || person.homeLocation !== 10) {
            return false;
        }
        if (person.specialRole || person.partnerId || (doctor && person.id === doctor.id)) {
            return false;
        }
        const members = householdMembers(person.householdId);
        return members.length === 1;
    });

    if (strict.length > 0) {
        return strict;
    }

    return population.filter(person => {
        if (!person.alive || person.age < 18 || person.isMinor || person.homeLocation !== 10) {
            return false;
        }
        if (person.specialRole || person.partnerId || (doctor && person.id === doctor.id)) {
            return false;
        }
        const members = householdMembers(person.householdId);
        return !members.some(member => member.age < 18);
    });
};

setup.Housing.roommate = function () {
    setup.Housing.ensure();
    const population = setup.Housing.population();
    let roommate = setup.NPC && typeof setup.NPC.personById === "function"
        ? setup.NPC.personById(setup.PlayerState.get("housingRoommateId", null))
        : population.find(person => person.id === setup.PlayerState.get("housingRoommateId", null));

    if (!roommate || !roommate.alive || roommate.age < 18) {
        const candidates = setup.Housing.eligibleRoommates();
        roommate = candidates.length > 0 ? setup.RNG.pick(candidates, "housing-roommate") : null;
    }

    if (roommate) {
        setup.PlayerState.set("housingRoommateId", roommate.id);
        setup.Housing.ensure().roommateId = roommate.id;
        if (setup.NPC && typeof setup.NPC.ensureKnowledge === "function") {
            const knowledge = setup.NPC.ensureKnowledge(roommate);
            knowledge.nameLevel = 2;
            knowledge.name = true;
        }
    }

    return roommate;
};

setup.Housing.roommateOpinionTone = function (doctor, roommate) {
    if (!doctor || !roommate || !setup.NPC || typeof setup.NPC.getLink !== "function") {
        return "neutral";
    }

    const link = setup.NPC.getLink(doctor, roommate.id);
    if (!link) {
        return "neutral";
    }

    const roles = Array.isArray(link.roles) ? link.roles : [];
    const affinity = Number(link.affinity) || 0;
    const trust = Number(link.trust) || 0;
    const respect = Number(link.respect) || 0;
    const resentment = Number(link.resentment) || 0;

    if (roles.some(role => ["enemy", "rival"].includes(role)) || affinity <= -35 || resentment >= 55) {
        return "negative";
    }
    if (roles.some(role => ["bestFriend", "friend", "spouse", "partner"].includes(role)) || affinity >= 40 || trust >= 50) {
        return "positive";
    }
    if (roles.includes("coworker") || respect >= 48) {
        return "professional";
    }
    if (affinity < 0 || trust < 5 || resentment >= 20) {
        return "wary";
    }
    return "neutral";
};

setup.Housing.roommateOpinion = function () {
    setup.Housing.ensure();
    const doctor = setup.Housing.doctor();
    const roommate = setup.Housing.roommate();
    if (!roommate) return "";

    const copy = setup.Housing.languageCopy();
    let stored = setup.PlayerState.get("housingRoommateOpinion", null);
    if (!stored || typeof stored !== "object") {
        const tone = setup.Housing.roommateOpinionTone(doctor, roommate);
        const options = copy.roommateOpinions[tone] || copy.roommateOpinions.neutral;
        stored = { tone, index: setup.RNG.int(0, options.length - 1, "housing-choice") };
        setup.PlayerState.set("housingRoommateOpinion", stored);
    }

    const options = copy.roommateOpinions[stored.tone] || copy.roommateOpinions.neutral;
    const text = options[Number(stored.index) % options.length] || options[0];
    return setup.Housing.format(text, { name: `${roommate.firstName} ${roommate.lastName}` });
};

setup.Housing.chooseStayIntention = function (intention) {
    const allowed = ["unsure", "needed", "indefinite"];
    const chosen = allowed.includes(intention) ? intention : "unsure";
    setup.PlayerState.set("housingStayIntention", chosen);
    setup.WorldState.set("infirmaryStage", "housingChoice");

    const doctor = setup.Housing.doctor();
    setup.Housing.roommate();
    setup.Housing.roommateOpinion();

    if (doctor && doctor.playerRelation) {
        doctor.playerRelation.familiarity = Math.max(1, Number(doctor.playerRelation.familiarity) || 0);
        if (chosen === "indefinite") doctor.playerRelation.respect = Math.min(100, (Number(doctor.playerRelation.respect) || 0) + 2);
        else if (chosen === "needed") doctor.playerRelation.respect = Math.min(100, (Number(doctor.playerRelation.respect) || 0) + 1);
    }

    if (setup.InfirmaryAdmission && typeof setup.InfirmaryAdmission.refresh === "function") setup.InfirmaryAdmission.refresh();
};

setup.Housing.finishAdmission = function () {
    setup.WorldState.setBastionStatus("provisionalResident");
    setup.WorldState.set("infirmaryQueueActive", false);
    setup.WorldState.set("infirmaryAssessmentComplete", true);
    setup.WorldState.set("infirmaryStage", "complete");
    setup.WorldState.set("infirmaryLastEvent", { type: "complete" });
    setup.PlayerState.set("infirmaryAdmissionCompleteDay", Number(setup.WorldState.currentDay()) || 1);
    setup.PlayerState.set("housingDecisionComplete", true);
    if (setup.NPC && typeof setup.NPC.noteInfirmaryReception === "function") setup.NPC.noteInfirmaryReception("completed");
    if (setup.Tasks && typeof setup.Tasks.complete === "function") setup.Tasks.complete("reportInfirmary");
    if (typeof UIBar !== "undefined" && typeof UIBar.update === "function") UIBar.update();
    if (setup.InfirmaryAdmission && typeof setup.InfirmaryAdmission.refresh === "function") setup.InfirmaryAdmission.refresh();
};

setup.Housing.reclaimProjectMaterials = function (housing) {
    if (!housing || !housing.projects || typeof housing.projects !== "object") return 0;
    housing.materials = housing.materials && typeof housing.materials === "object" ? housing.materials : {};
    let returned = 0;
    Object.values(housing.projects).forEach(project => {
        if (!project || project.status === "complete" || !project.reserved) return;
        Object.entries(project.reserved).forEach(([resource, quantity]) => {
            const count = Math.max(0, Math.floor(Number(quantity) || 0));
            if (!count) return;
            housing.materials[resource] = Math.max(0, Math.floor(Number(housing.materials[resource]) || 0)) + count;
            returned += count;
        });
        project.reserved = {}; // repeat moves must not return the same items twice
    });
    return returned;
};

setup.Housing.resetResidenceExpansion = function (housing, condition, preset) {
    if (!housing) return;
    housing.expansionType = "none";
    housing.levels = {};
    housing.durability = {};
    housing.projects = {};
    if (typeof setup.Housing.ensureExpansion === "function") setup.Housing.ensureExpansion(housing);
    const targetCondition = setup.Utils.clamp(Math.round(Number(condition) || 0), 0, 100);
    Object.keys(housing.durability || {}).forEach(track => { housing.durability[track] = targetCondition; });
    Object.entries(preset || {}).forEach(([track, level]) => {
        if (housing.levels && Object.prototype.hasOwnProperty.call(housing.levels, track)) {
            housing.levels[track] = setup.Utils.clamp(Math.round(Number(level) || 0), 0, setup.Housing.TRACKS[track].max);
        }
    });
    housing.expansionType = housing.type;
};

setup.Housing.configureResidence = function (config) {
    const settings = config || {};
    const housingType = settings.type === "shared" ? "shared" : "private";
    const housing = setup.Housing.ensure();
    if (housing.assigned) setup.Housing.reclaimProjectMaterials(housing);
    /* Moving before formal eviction must not erase unpaid rent. Transfer the
       previous landlord's claim before replacing the billing contract. */
    const carriedArrears = housing.assigned && housing.billing
        ? Math.max(0, Math.floor(Number(housing.billing.arrears) || 0)) : 0;
    if (carriedArrears > 0) setup.PlayerState.set(
        "housingEvictionDebt", setup.Housing.evictionDebt() + carriedArrears);
    const roommate = housingType === "shared" ? (settings.roommate || setup.Housing.roommate()) : null;
    housing.assigned = true;
    housing.type = housingType;
    housing.locationId = [10, 13].includes(Number(settings.locationId)) ? Number(settings.locationId) : 10;
    housing.tenure = settings.tenure || "rented";
    housing.propertyId = null;
    housing.rooms = Math.max(1, Number(settings.rooms) || (housingType === "shared" ? 2 : 1));
    housing.registryCondition = setup.Utils.clamp(Math.round(Number(settings.condition) || (housingType === "shared" ? 55 : 22)), 0, 100);
    housing.roommateId = housingType === "shared" && roommate ? roommate.id : null;
    housing.doctorId = setup.PlayerState.get("housingDoctorId", null);
    housing.condition = housing.registryCondition;
    housing.comfort = setup.Utils.clamp(Math.round(Number(settings.comfort) || (housingType === "shared" ? 45 : 18)), 0, 100);
    housing.privacy = setup.Utils.clamp(Math.round(Number(settings.privacy) || (housingType === "shared" ? 28 : 82)), 0, 100);
    housing.repairs = [];
    housing.assignedAt = setup.WorldState.clock();
    housing.source = String(settings.source || "lowerDistrict");
    housing.offerId = settings.offerId || null;
    housing.landlordId = settings.landlordId || null;
    housing.riskProfile = String(settings.riskProfile || "standard");
    housing.billing = setup.Housing.defaultBilling();
    Object.assign(housing.billing, settings.billing || {});
    housing.billing.rate = Math.max(0, Math.round(Number(housing.billing.rate) || 0));
    housing.billing.periodDays = Math.max(0, Math.round(Number(housing.billing.periodDays) || 0));
    housing.billing.nextDueDay = Math.max(0, Math.round(Number(housing.billing.nextDueDay) || 0));
    housing.billing.freeUntilDay = Math.max(0, Math.round(Number(housing.billing.freeUntilDay) || 0));
    housing.billing.serviceMinutes = Math.max(0, Math.round(Number(housing.billing.serviceMinutes) || 0));
    housing.billing.serviceDue = Boolean(housing.billing.serviceDue);
    setup.Housing.resetResidenceExpansion(housing, housing.registryCondition, settings.levels || null);
    setup.WorldState.setHousingStatus(housingType);
    setup.PlayerState.set("housingSearchNeeded", false);
    setup.Housing.population().forEach(person => {
        person.isPlayerRoommate = Boolean(housingType === "shared" && roommate && person.id === roommate.id);
    });
    if (setup.HousingRacket && setup.HousingRacket.onHousingAssigned) setup.HousingRacket.onHousingAssigned();
    return housing;
};

setup.Housing.assign = function (type) {
    const housingType = type === "shared" ? "shared" : "private";
    const day = Number(setup.WorldState.currentDay()) || 1;
    setup.Housing.configureResidence({
        type: housingType,
        tenure: "assigned",
        source: "official",
        condition: housingType === "shared" ? 55 : 22,
        comfort: housingType === "shared" ? 45 : 18,
        privacy: housingType === "shared" ? 28 : 82,
        billing: {
            mode: "weekly",
            rate: setup.Housing.OFFICIAL_WEEKLY_RENT[housingType],
            periodDays: 7,
            freeUntilDay: day + setup.Housing.OFFICIAL_FREE_DAYS - 1,
            nextDueDay: day + setup.Housing.OFFICIAL_FREE_DAYS
        }
    });
    setup.PlayerState.set("housingAssignmentComplete", true);
    setup.PlayerState.set("housingOfficialDeclined", false);
    setup.Housing.finishAdmission();
};

setup.Housing.declineOfficialHousing = function () {
    const housing = setup.Housing.ensure();
    housing.assigned = false;
    housing.type = "none";
    housing.source = "none";
    housing.offerId = null;
    housing.landlordId = null;
    housing.riskProfile = "standard";
    housing.billing = setup.Housing.defaultBilling();
    housing.roommateId = null;
    setup.WorldState.setHousingStatus("none");
    setup.PlayerState.set("housingAssignmentComplete", false);
    setup.PlayerState.set("housingOfficialDeclined", true);
    setup.PlayerState.set("housingSearchNeeded", true);
    setup.Housing.population().forEach(person => { person.isPlayerRoommate = false; });
    setup.Housing.finishAdmission();
};

setup.Housing.evictionDebt = function () {
    return Math.max(0, Math.floor(Number(setup.PlayerState.get("housingEvictionDebt", 0)) || 0));
};

setup.Housing.payEvictionDebt = function () {
    const debt = setup.Housing.evictionDebt();
    if (debt <= 0 || Number(setup.Economy.tokens()) < debt) return false;
    setup.Economy.changeTokens(-debt);
    setup.PlayerState.set("housingEvictionDebt", 0);
    if (setup.LowerDistrict && typeof setup.LowerDistrict.setResult === "function") {
        setup.LowerDistrict.setResult("housing.outside.debtPaid", { amount: debt }, "good");
    }
    return true;
};

setup.Housing.evictForArrears = function (housing, day) {
    if (!housing || !housing.assigned) return false;
    const bill = housing.billing || {};
    const due = Math.max(0, Math.floor(Number(bill.arrears) || 0));
    if (!due) return false;
    setup.PlayerState.set("housingEvictionDebt", setup.Housing.evictionDebt() + due);
    housing.assigned = false;
    housing.type = "none";
    housing.source = "none";
    housing.roommateId = null;
    housing.billing = setup.Housing.defaultBilling();
    housing.lastResult = { key: "housing.outside.evicted", values: { amount: due }, tone: "bad" };
    setup.WorldState.setHousingStatus("none");
    setup.PlayerState.set("housingSearchNeeded", true);
    setup.PlayerState.set("housingEvictionDay", day);
    if (setup.NPCState && typeof setup.NPCState.population === "function") {
        const population = setup.NPCState.population();
        if (Array.isArray(population)) population.forEach(person => {
            if (person && person.isPlayerRoommate) person.isPlayerRoommate = false;
        });
    }
    if (setup.LowerDistrict && typeof setup.LowerDistrict.setResult === "function") {
        setup.LowerDistrict.setResult("housing.outside.evicted", { amount: due }, "bad");
    }
    return true;
};

setup.Housing.processBillingDay = function (housing, day) {
    if (housing.tenure === "owned" && housing.propertyId) { if (housing.billing?.mode !== "none") setup.Housing.closeRentalContract(housing); return; }
    if (!housing || !housing.assigned || !housing.billing) return;
    const billing = housing.billing;
    if (billing.mode === "service") {
        if (billing.nextDueDay > 0 && day >= billing.nextDueDay && !billing.serviceDue) {
            billing.serviceDue = true;
            billing.serviceDueSinceDay = billing.nextDueDay;
            billing.nextDueDay += Math.max(1, Number(billing.periodDays) || 7);
        }
        return;
    }
    if (!["weekly", "nightly"].includes(billing.mode) || billing.rate <= 0 || billing.nextDueDay <= 0) return;
    // Recover a missed instalment first: a solvent player must never be
    // evicted because the automatic charge kept paying only new weeks.
    const owed = Math.max(0, Math.floor(Number(billing.arrears) || 0));
    if (owed > 0 && Number(setup.Economy.tokens()) >= owed) {
        setup.Economy.changeTokens(-owed);
        billing.arrears = 0;
        billing.overdueSinceDay = 0;
        billing.lastPaidDay = day;
        housing.lastResult = {key:"housing.rent.autoRecovered", values:{amount:owed}, tone:"good"};
    }
    const period = Math.max(1, Number(billing.periodDays) || (billing.mode === "nightly" ? 1 : 7));
    while (day >= billing.nextDueDay) {
        const due = Math.max(0, Number(billing.rate) || 0);
        if ((Number(setup.Economy.tokens()) || 0) >= due) {
            setup.Economy.changeTokens(-due);
            billing.lastPaidDay = billing.nextDueDay;
            housing.lastResult = {key:"housing.rent.autoPaid", values:{amount:due},tone:"neutral"};
        } else {
            billing.arrears += due;
            if (!billing.overdueSinceDay) billing.overdueSinceDay = billing.nextDueDay;
            housing.lastResult = {key:"housing.rent.missedNotice",values:{amount:billing.arrears},tone:"bad"};
        }
        billing.nextDueDay += period;
        if (billing.arrears > 0 && billing.overdueSinceDay > 0
            && day - billing.overdueSinceDay >= setup.Housing.EVICTION_GRACE_DAYS) {
            setup.Housing.evictForArrears(housing, day);
            return;
        }
    }
    if (billing.arrears > 0 && billing.overdueSinceDay > 0) {
        const remaining=setup.Housing.EVICTION_GRACE_DAYS - (day - billing.overdueSinceDay);
        if (remaining <= 0) setup.Housing.evictForArrears(housing, day);
        else if (remaining <= 5) housing.lastResult = {
            key:"housing.rent.evictionWarning",values:{amount:billing.arrears,days:remaining},tone:"bad"
        };
    }
};

setup.Housing.payArrears = function () {
    const housing = setup.Housing.ensure();
    const billing = housing.billing || setup.Housing.defaultBilling();
    const amount = Math.max(0, Math.round(Number(billing.arrears) || 0));
    if (amount <= 0 || (Number(setup.Economy.tokens()) || 0) < amount) return false;
    setup.Economy.changeTokens(-amount);
    billing.arrears = 0;
    billing.overdueSinceDay = 0;
    billing.lastPaidDay = Number(setup.WorldState.currentDay()) || 1;
    housing.lastResult = { key: "housing.rent.result.paid", values: { amount }, tone: "good" };
    if (typeof setup.Housing.refreshHome === "function") setup.Housing.refreshHome();
    return true;
};

setup.Housing.billingSummary = function () {
    const housing = setup.Housing.ensure();
    const billing = housing.billing || setup.Housing.defaultBilling();
    if (billing.mode === "none") return setup.t("housing.rent.none");
    if (billing.arrears > 0) return setup.t("housing.rent.arrears", { amount: billing.arrears, day: billing.nextDueDay });
    if (billing.mode === "service") {
        return billing.serviceDue
            ? setup.t("housing.rent.serviceDue")
            : setup.t("housing.rent.service", { day: billing.nextDueDay });
    }
    if (billing.freeUntilDay >= (Number(setup.WorldState.currentDay()) || 1)) {
        return setup.t("housing.rent.free", { day: billing.freeUntilDay, rate: billing.rate });
    }
    return setup.t(billing.mode === "nightly" ? "housing.rent.nightly" : "housing.rent.weekly", {
        rate: billing.rate,
        day: billing.nextDueDay
    });
};


setup.Housing.roommateIsHome = function () {
    const housing = setup.Housing.ensure();
    if (!housing.assigned || Number(housing.locationId) !== 10 || housing.type !== "shared" || !housing.roommateId) {
        return false;
    }
    const roommate = setup.NPC && typeof setup.NPC.personById === "function"
        ? setup.NPC.personById(housing.roommateId)
        : null;
    if (!roommate || !roommate.alive || !roommate.state) {
        return false;
    }
    return Number(roommate.state.currentLocation) === 10
        && ["resting", "sleeping"].includes(roommate.state.activity);
};

setup.Housing.recordLabel = function () {
    const housing = setup.Housing.ensure();
    if (!housing.assigned || housing.type === "none") {
        return setup.t("dossier.housing.none");
    }
    if (housing.type === "shared") {
        const roommate = setup.NPC && typeof setup.NPC.personById === "function"
            ? setup.NPC.personById(housing.roommateId)
            : null;
        const name = roommate ? `${roommate.firstName} ${roommate.lastName}` : setup.t("ui.unknown");
        return setup.t("dossier.housing.shared", { name });
    }
    return setup.t("dossier.housing.private");
};

setup.Housing.choiceContext = function () {
    const copy = setup.Housing.languageCopy();
    const roommate = setup.Housing.roommate();
    const roommateName = roommate
        ? `${roommate.firstName} ${roommate.lastName}`
        : setup.t("ui.unknown");
    const storedIntention = setup.PlayerState.get("housingStayIntention", "unsure");
    const intention = ["unsure", "needed", "indefinite"].includes(storedIntention) ? storedIntention : "unsure";
    const roommateOpinion = setup.Housing.stripOuterDialogueQuotes(setup.Housing.roommateOpinion());

    const segments = [{ text: copy.stayReaction[intention], dialogue: false }]
        .concat(setup.Housing.doctorChoiceSegments())
        .concat([
            { text: setup.t("housing.official.terms", { shared: setup.Housing.OFFICIAL_WEEKLY_RENT.shared, private: setup.Housing.OFFICIAL_WEEKLY_RENT.private }), dialogue: true },
            { text: setup.t("housing.official.alternative"), dialogue: true }
        ]);
    return {
        segments,
        values: { name: roommateName, roommateOpinion }
    };
};

setup.Housing.completionSegments = function () {
    const housing = setup.Housing.ensure();
    const copy = setup.Housing.languageCopy();
    const paragraphs = copy.completion[housing.assigned ? housing.type : "none"] || copy.completion.private;
    const roommate = housing.type === "shared" ? setup.Housing.roommate() : null;
    const roommateName = roommate
        ? `${roommate.firstName} ${roommate.lastName}`
        : setup.t("ui.unknown");
    const values = { name: roommateName };

    return paragraphs.map((line, index) => ({
        text: setup.Housing.format(line, values),
        dialogue: index === 1 || index === 3
    }));
};

setup.Housing.homeContext = function () {
    const housing = setup.Housing.ensure();
    setup.World.arrive([10, 13].includes(Number(housing.locationId)) ? Number(housing.locationId) : 10);

    const context = {
        housing,
        paragraphs: [],
        roommate: null,
        roommateName: setup.t("ui.unknown"),
        roommatePresent: false,
        canTalk: false,
        talkLabel: "",
        leavePassage: Number(housing.locationId) === 13 ? "BastionUpperDistrict" : "BastionLowerDistrict",
        leaveLabel: setup.t(Number(housing.locationId) === 13 ? "council.home.leaveUpper" : "housing.home.leave")
    };

    if (!housing.assigned || housing.type === "none") {
        context.paragraphs = [setup.t("dossier.housing.none")];
        return context;
    }

    if (Number(housing.locationId) === 13) {
        context.paragraphs = [
            setup.t("council.home.upper.description.1"),
            setup.t("council.home.upper.description.2")
        ];
        return context;
    }

    if (housing.type === "private") {
        context.paragraphs = setup.Housing.languageCopy().home.private.slice();
        return context;
    }

    const roommate = setup.NPC && typeof setup.NPC.personById === "function"
        ? setup.NPC.personById(housing.roommateId)
        : null;
    const roommateName = roommate
        ? `${roommate.firstName} ${roommate.lastName}`
        : setup.t("ui.unknown");
    const roommatePresent = Boolean(roommate && setup.Housing.roommateIsHome());
    const availability = roommatePresent && setup.NPC && typeof setup.NPC.conversationAvailability === "function"
        ? setup.NPC.conversationAvailability(roommate)
        : { available: false };

    context.roommate = roommate;
    context.roommateName = roommateName;
    context.roommatePresent = roommatePresent;
    context.canTalk = Boolean(roommate && availability.available);
    context.talkLabel = setup.t("housing.home.talk", { name: roommateName });
    context.paragraphs = setup.Housing.languageCopy().home.shared.map(text => (
        setup.Housing.format(text, { name: roommateName })
    ));
    context.paragraphs.push(
        roommatePresent
            ? setup.t("housing.home.roommatePresent", { name: roommateName })
            : setup.t("housing.home.roommateAbsent")
    );

    return context;
};
