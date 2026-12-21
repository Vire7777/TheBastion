"use strict";

/* Consequence-driven Upper District stories. These deliberately reuse the
 * existing relationship, reputation, housing, economy, investigation and
 * rumour systems rather than creating a parallel story-state layer. */
setup.UpperStories = setup.UpperStories || {};
const US = setup.UpperStories;
const ULSA = setup.LongStoryArcs;

US.LOC = Object.freeze({ market: 4, lower: 10, council: 11, upper: 13 });
US.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
US.person = id => ULSA.person(id);
US.name = person => ULSA.name(person);
US.rel = (person, changes) => ULSA.rel(person, changes);
US.rep = (locationId, delta, reason) => setup.Reputation.district.change(Number(locationId), Number(delta) || 0, String(reason || "upperStory"));
US.actions = content => ULSA.actions(content);
US.resolve = (person, action, difficulty, skills, context, locationId) => ULSA.resolve(person, action, difficulty, skills, context, locationId);
US.finish = (instance, key, outcome, tone, values) => ULSA.finish(instance, key, outcome, tone, values || {});
US.flag = (id, value) => ULSA.flag(id, value);
US.thread = id => ULSA.thread(id);
US.after = thread => ULSA.after(thread);
US.people = function (locationId, excluded) {
    const blocked = new Set((excluded || []).filter(Boolean));
    return ULSA.people(locationId).filter(person => !blocked.has(person.id));
};
US.pick = function (locationId, excluded, predicate) {
    const blocked = ULSA.reservedActorIds();
    (excluded || []).filter(Boolean).forEach(id => blocked.add(id));
    const eligible = person => person && person.alive !== false && !person.isMinor
        && Number.isFinite(Number(person.age)) && Number(person.age) >= 18
        && !blocked.has(person.id) && (!predicate || predicate(person))
        && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person));
    const local = US.people(locationId, excluded).filter(eligible);
    const present = new Set(setup.NPC.presentAt(locationId).map(person => person.id));
    const onScene = local.filter(person => present.has(person.id));
    const candidates = onScene.length ? onScene : (local.length ? local : setup.NPC.ensurePopulation().filter(eligible));
    if (!candidates.length) return null;
    return candidates[setup.RNG.int(0, candidates.length - 1, `upper-story-cast:${locationId}`)];
};
US.publish = function (id, key, gazetteKey, topics, importance, values, options) {
    if (!setup.Rumours || typeof setup.Rumours.publishFact !== "function") return null;
    const extra = options || {};
    return setup.Rumours.publishFact({
        id: `upper:${id}:${US.day()}`,
        source: "upperDistrictStory",
        key,
        gazetteKey: gazetteKey || null,
        values: values || {},
        topics: topics || ["social"],
        importance: Number(importance) || 5,
        valence: Number(extra.valence) || 0,
        durationDays: Number(extra.durationDays) || 9,
        scope: extra.scope || "bastion",
        originLocation: Number(extra.originLocation) || US.LOC.upper,
        locations: Array.isArray(extra.locations) ? extra.locations : [],
        gazetteVisibility: gazetteKey ? (extra.gazetteVisibility === undefined ? 0.75 : extra.gazetteVisibility) : 0,
        reliability: extra.reliability || "confirmed",
        truth: extra.truth || "confirmed"
    });
};
US.canPay = amount => Math.max(0, Number(setup.Economy.tokens()) || 0) >= Number(amount || 0);
US.pay = amount => { if (!US.canPay(amount)) return false; setup.Economy.pay(Number(amount)); return true; };
US.favor = function (person, source) {
    if (person && setup.NPCMemory && typeof setup.NPCMemory.addFavorFromNpc === "function") setup.NPCMemory.addFavorFromNpc(person, 1, source);
};

/* ------------------------------------------------------------------
 * Grade-3 investigation — The accused servant.
 * ------------------------------------------------------------------ */
if (setup.CouncilHouse && setup.CouncilHouse.ADVANCED_CASE_TEMPLATES) {
    setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.upperServantTheft = {
        unique: true,
        minGrade: 3,
        mode: "field",
        difficulty: 10,
        minActionsToConclude: 5,
        actorSpecs: {
            owner: { occupations: ["official", "adviser", "storekeeper", "secretary", "clerk"], minAge: 36 },
            relative: { occupations: ["official", "storekeeper", "clerk", "adviser"], minAge: 22 },
            servant: { occupations: ["porter", "cleaner", "cook", "storekeeper", "courier"], minAge: 20 },
            recipient: { occupations: ["porter", "cleaner", "laborer", "cook", "insectKeeper", "repairer"], minAge: 20 },
            fence: { occupations: ["fence", "vendor", "dealer", "storekeeper"], minAge: 22 }
        },
        onActorsBuilt(actors) {
            const owner = US.person(actors && actors.ownerId);
            const relative = US.person(actors && actors.relativeId);
            const servant = US.person(actors && actors.servantId);
            const recipient = US.person(actors && actors.recipientId);
            const fence = US.person(actors && actors.fenceId);
            if (owner) owner.homeLocation = US.LOC.upper;
            if (relative) relative.homeLocation = US.LOC.upper;
            if (servant) servant.workLocation = US.LOC.upper;
            if (recipient) recipient.homeLocation = US.LOC.lower;
            if (fence) fence.workLocation = US.LOC.market;
            if (owner && relative && setup.NPC && typeof setup.NPC.addMutualRole === "function") {
                setup.NPC.addMutualRole(owner, relative, "parent", "child", { familiarity: 75, affinity: 25, trust: 45 }, { familiarity: 75, affinity: 20, trust: 35 });
                relative.familyId = owner.familyId || relative.familyId || `upper-family-${owner.id}`;
                owner.familyId = relative.familyId;
            }
        },
        witnesses: [
            { role: "owner", questions: [
                { id: "relic", reveals: ["relicValuable", "servantAccused"] },
                { id: "access", reveals: ["servantHadAccess"] },
                { id: "relative", requires: ["pawnTrail"], skills: { reasoning: 4, composure: 3 }, difficulty: 10, reveals: ["ownerRecognisesRelativeDebt"] }
            ] },
            { role: "servant", questions: [
                { id: "shift", reveals: ["servantTimeline"] },
                { id: "supplies", requires: ["lowerSupplies"], skills: { empathy: 4, composure: 2 }, difficulty: 8, reveals: ["servantAdmitsPettyTheft"] },
                { id: "relic", requires: ["cabinetNoForce"], skills: { empathy: 4, reasoning: 3 }, difficulty: 9, reveals: ["servantDeniesRelic"] }
            ] },
            { role: "recipient", questions: [
                { id: "gifts", reveals: ["lowerSupplies"] },
                { id: "relic", requires: ["servantAdmitsPettyTheft"], reveals: ["recipientNeverSawRelic"] }
            ] },
            { role: "fence", questions: [
                { id: "oldObject", reveals: ["pawnTrail"] },
                { id: "seller", requires: ["pawnTrail"], skills: { commerce: 5, streetwise: 3 }, difficulty: 10, reveals: ["relativePawnedRelic"] }
            ] },
            { role: "relative", questions: [
                { id: "money", reveals: ["relativeDebt"] },
                { id: "pawn", requires: ["relativePawnedRelic"], skills: { composure: 4, reasoning: 4 }, difficulty: 10, reveals: ["relativeConfession"] }
            ] }
        ],
        scenes: [
            { id: "upperResidence", locationId: US.LOC.upper, minutes: 75, skills: { observation: 4, appraisal: 3, reasoning: 2 }, difficulty: 9, reveals: ["cabinetNoForce", "houseLedgerGap"] },
            { id: "lowerRecipients", locationId: US.LOC.lower, minutes: 60, skills: { streetwise: 4, empathy: 3 }, difficulty: 8, reveals: ["lowerSupplies"] },
            { id: "marketPawn", locationId: US.LOC.market, minutes: 60, skills: { commerce: 4, appraisal: 4, streetwise: 2 }, difficulty: 9, reveals: ["pawnTrail"] }
        ],
        contradictions: [
            { id: "wrongTheft", requires: ["servantAdmitsPettyTheft", "relativePawnedRelic"] },
            { id: "accessNotProof", requires: ["servantHadAccess", "cabinetNoForce", "relativePawnedRelic"] },
            { id: "familyCover", requires: ["ownerRecognisesRelativeDebt", "relativeConfession"] }
        ],
        conclusions: {
            chargeServant: { truth: "wrong", followUp: "supervisorRebuke", standing: -5, retaliationRole: "servant" },
            chargeRelative: { truth: "correct", followUp: "supervisorApprove", standing: 5, retaliationRole: "relative" },
            exposeBoth: { truth: "nuancedTruth", followUp: "supervisorApprove", standing: 6 },
            quietRestitution: { truth: "complicit", followUp: "supervisorUneasy", standing: 1 }
        },
        onConclusion(caseRecord, conclusionId) {
            const owner = US.person(caseRecord.actors && caseRecord.actors.ownerId);
            const relative = US.person(caseRecord.actors && caseRecord.actors.relativeId);
            const servant = US.person(caseRecord.actors && caseRecord.actors.servantId);
            const recipient = US.person(caseRecord.actors && caseRecord.actors.recipientId);
            if (conclusionId === "chargeServant") {
                US.rep(US.LOC.upper, 3, "upperServantCharged"); US.rep(US.LOC.lower, -4, "upperServantScapegoated");
                US.rel(owner, { affinity: 5, trust: 6, respect: 4 }); US.rel(servant, { affinity: -10, trust: -12, respect: -8 });
                US.publish("servantScapegoat", "upper.rumour.servant.scapegoat", "upper.gazette.servant.scapegoat", ["crime", "investigation", "class"], 7, { servant: US.name(servant) }, { valence: -1 });
            } else if (conclusionId === "chargeRelative") {
                US.rep(US.LOC.council, 4, "upperRelativeCharged"); US.rep(US.LOC.upper, -3, "upperFamilyExposed"); US.rep(US.LOC.lower, 2, "upperServantCleared");
                US.rel(owner, { affinity: -8, trust: -10, respect: -4 }); US.rel(servant, { affinity: 7, trust: 8, respect: 5 }); US.rel(relative, { affinity: -12, trust: -12, respect: -8 });
                US.publish("servantTruth", "upper.rumour.servant.truth", "upper.gazette.servant.truth", ["crime", "investigation", "upper"], 8, { relative: US.name(relative) }, { valence: -1 });
            } else if (conclusionId === "exposeBoth") {
                US.rep(US.LOC.council, 5, "upperBothExposed"); US.rep(US.LOC.upper, -2, "upperFamilyAndServantExposed"); US.rep(US.LOC.lower, -1, "upperPettyTheftExposed");
                US.rel(servant, { trust: -3, respect: 2 }); US.rel(relative, { affinity: -10, trust: -10 }); US.rel(recipient, { trust: -4 });
                US.publish("servantBoth", "upper.rumour.servant.both", "upper.gazette.servant.both", ["crime", "investigation", "class"], 8, {}, { valence: -1 });
            } else {
                US.rep(US.LOC.upper, 2, "upperQuietRestitution"); US.rep(US.LOC.council, -2, "upperQuietRestitution");
                US.rel(owner, { affinity: 3, trust: 4 }); US.rel(relative, { affinity: 3, trust: 5 }); US.rel(servant, { affinity: 4, trust: 4 });
                US.favor(relative, "upperQuietRestitution");
                US.publish("servantQuiet", "upper.rumour.servant.quiet", null, ["upper", "crime", "social"], 4, {}, { reliability: "uncertain", gazetteVisibility: 0 });
            }
            US.flag("upperServantTheft", conclusionId);
        }
    };
}

/* ------------------------------------------------------------------
 * 1. The wall behind the tapestry.
 * ------------------------------------------------------------------ */
US.wallFinal = function (instance, owner, outcome, tone, values) {
    US.flag("upperMyceliumWall", outcome);
    US.finish(instance, "upper.story.wall", outcome, tone, Object.assign({ owner: US.name(owner) }, values || {}));
};
US.startWallThread = function (owner, origin) {
    return setup.ContextEvents.startThread("upperMyceliumWall", {
        ownerId: owner && owner.id,
        origin: String(origin || "hidden"),
        startedDay: US.day(),
        eligibleDay: US.day() + setup.RNG.int(5, 10, "upper-wall-delay"),
        severity: setup.RNG.int(1, 3, "upper-wall-severity")
    });
};
US.openWallAfterInspect = function (instance, owner) {
    setup.ContextEvents.openScene(setup.t("upper.story.wall.inspect.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.wall.inspect.lead", { owner: US.name(owner) }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.inspect.choice.report"), () => {
            US.rep(US.LOC.council, 3, "upperWallReported"); US.rep(US.LOC.upper, -2, "upperWallReported");
            US.rel(owner, { familiarity: 5, affinity: -7, trust: -8, respect: -2 });
            ULSA.influence(`upper-wall-evacuation-${US.day()}`, { materials: 1, social: 1 }, 4);
            US.publish("wallReported", "upper.rumour.wall.reported", "upper.gazette.wall.reported", ["housing", "mycelium", "upper"], 6, {}, { valence: -1 });
            US.wallFinal(instance, owner, "reported", "neutral");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.inspect.choice.repair"), () => {
            const check = US.resolve(owner, "upperWallRepair", 10, ["mycology", "crafting", "mechanics"], "work", US.LOC.upper);
            if (check.success) {
                US.rep(US.LOC.upper, 3, "upperWallRepaired"); US.rel(owner, { familiarity: 5, affinity: 5, trust: 7, respect: 5 }); US.favor(owner, "upperWallRepair");
                US.wallFinal(instance, owner, "repaired", "good");
            } else {
                US.startWallThread(owner, "failedRepair"); US.rel(owner, { familiarity: 4, trust: -2, respect: -1 });
                US.wallFinal(instance, owner, "repairFailed", "bad");
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.inspect.choice.silence"), () => {
            setup.Economy.credit(7); US.startWallThread(owner, "paidSilence");
            US.rep(US.LOC.upper, 1, "upperWallSilence"); US.rel(owner, { familiarity: 4, affinity: 3, trust: 5, respect: -1 });
            US.wallFinal(instance, owner, "silencePaid", "good", { amount: 7 });
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.inspect.choice.warn"), () => {
            US.startWallThread(owner, "neighborsWarned"); US.rep(US.LOC.upper, -1, "upperWallNeighborsWarned"); US.rel(owner, { affinity: -5, trust: -6 });
            US.publish("wallWhisper", "upper.rumour.wall.whisper", null, ["housing", "mycelium", "upper"], 4, {}, { reliability: "credible", scope: "local", locations: [US.LOC.upper], gazetteVisibility: 0 });
            US.wallFinal(instance, owner, "neighborsWarned", "neutral");
        });
    }, "upper-wall-inspect-modal");
};
US.openWall = function (instance) {
    const owner = US.person(instance.actorIds && instance.actorIds[0]);
    setup.ContextEvents.openScene(setup.t("upper.story.wall.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.wall.lead", { owner: US.name(owner) }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.choice.take"), () => {
            setup.Economy.credit(7); US.startWallThread(owner, "paidSilence"); US.rel(owner, { familiarity: 4, affinity: 3, trust: 5, respect: -1 });
            US.wallFinal(instance, owner, "silencePaid", "good", { amount: 7 });
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.choice.demand"), () => {
            const result = US.resolve(owner, "upperWallDemand", 9, ["commerce", "intimidation", "streetwise"], "social", US.LOC.upper);
            if (result.success) {
                setup.Economy.credit(13); US.startWallThread(owner, "paidSilence"); US.rel(owner, { familiarity: 5, affinity: -1, trust: 3, respect: 3 });
                US.wallFinal(instance, owner, "silenceDemanded", "good", { amount: 13 });
            } else {
                US.rel(owner, { familiarity: 4, affinity: -5, trust: -5, respect: -2 });
                US.openWallAfterInspect(instance, owner);
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.choice.inspect"), () => US.openWallAfterInspect(instance, owner));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.choice.report"), () => {
            US.rep(US.LOC.council, 3, "upperWallReportedDirect"); US.rep(US.LOC.upper, -2, "upperWallReportedDirect"); US.rel(owner, { affinity: -8, trust: -9, respect: -3 });
            ULSA.influence(`upper-wall-evacuation-${US.day()}`, { materials: 1, social: 1 }, 4);
            US.publish("wallReported", "upper.rumour.wall.reported", "upper.gazette.wall.reported", ["housing", "mycelium", "upper"], 6, {}, { valence: -1 });
            US.wallFinal(instance, owner, "reported", "neutral");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.choice.warn"), () => {
            US.startWallThread(owner, "neighborsWarned"); US.rep(US.LOC.upper, -1, "upperWallNeighborsWarned"); US.rel(owner, { affinity: -5, trust: -6 });
            US.wallFinal(instance, owner, "neighborsWarned", "neutral");
        });
    }, "upper-wall-modal");
};
US.openWallConsequence = function (instance) {
    const thread = US.thread("upperMyceliumWall");
    const owner = US.person(thread && thread.ownerId);
    if (!thread) return US.finish(instance, "upper.story.wall.follow", "gone", "neutral", {});
    setup.ContextEvents.openScene(setup.t("upper.story.wall.follow.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(`upper.story.wall.follow.${thread.origin === "neighborsWarned" ? "warned" : "worse"}`, { owner: US.name(owner) }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.follow.choice.evacuate"), () => {
            setup.ContextEvents.closeThread("upperMyceliumWall", "evacuated"); US.rep(US.LOC.council, 3, "upperWallLateEvacuation"); US.rep(US.LOC.upper, -2, "upperWallLateEvacuation");
            ULSA.influence(`upper-wall-late-${US.day()}`, { materials: 2, social: 1 }, 6);
            US.publish("wallEvacuated", "upper.rumour.wall.evacuated", "upper.gazette.wall.evacuated", ["housing", "mycelium", "upper"], 8, {}, { valence: -1 });
            US.finish(instance, "upper.story.wall.follow", "evacuated", "neutral", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.follow.choice.contain"), () => {
            const result = US.resolve(owner, "upperWallEmergencyContain", 12, ["mycology", "crafting", "mechanics"], "work", US.LOC.upper);
            setup.ContextEvents.closeThread("upperMyceliumWall", result.success ? "contained" : "breach");
            if (result.success) {
                US.rep(US.LOC.upper, 4, "upperWallContained"); US.rel(owner, { affinity: 4, trust: 6, respect: 6 });
                US.publish("wallContained", "upper.rumour.wall.contained", null, ["housing", "mycelium", "upper"], 5, {}, { valence: 1, gazetteVisibility: 0 });
                US.finish(instance, "upper.story.wall.follow", "contained", "good", {});
            } else {
                US.rep(US.LOC.upper, -4, "upperWallBreach"); US.rep(US.LOC.council, -2, "upperWallBreach"); ULSA.influence(`upper-wall-breach-${US.day()}`, { materials: 3, social: 2, medicine: 1 }, 9);
                US.publish("wallBreach", "upper.rumour.wall.breach", "upper.gazette.wall.breach", ["housing", "mycelium", "crisis"], 9, {}, { valence: -1, durationDays: 14 });
                US.finish(instance, "upper.story.wall.follow", "breach", "bad", {});
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.wall.follow.choice.hide"), () => {
            setup.ContextEvents.closeThread("upperMyceliumWall", "breachHidden"); US.rep(US.LOC.upper, -5, "upperWallHiddenBreach"); US.rep(US.LOC.council, -3, "upperWallHiddenBreach");
            ULSA.influence(`upper-wall-hidden-breach-${US.day()}`, { materials: 3, social: 3, medicine: 1 }, 10);
            US.publish("wallHiddenBreach", "upper.rumour.wall.hiddenBreach", "upper.gazette.wall.breach", ["housing", "mycelium", "scandal"], 9, {}, { valence: -1, durationDays: 14 });
            US.finish(instance, "upper.story.wall.follow", "hiddenBreach", "bad", {});
        });
    }, "upper-wall-follow-modal");
};

/* ------------------------------------------------------------------
 * 3. The empty room — rare Upper District housing opportunity.
 * ------------------------------------------------------------------ */
US.EMPTY_ROOM_RENT = 16;
US.configureEmptyRoom = function (landlord) {
    const day = US.day();
    return setup.Housing.configureResidence({
        type: "private", locationId: US.LOC.upper, tenure: "rented", source: "upperRareRoom", offerId: "emptyRoom",
        landlordId: landlord && landlord.id, rooms: 2, condition: 80, comfort: 76, privacy: 86,
        levels: { roof: 2, windows: 2, door: 2, walls: 2, bedding: 2, living: 2, storage: 2, heating: 1 },
        billing: { mode: "weekly", rate: US.EMPTY_ROOM_RENT, periodDays: 7, freeUntilDay: 0, nextDueDay: day + 7 }
    });
};
US.rentEmptyRoom = function (instance, landlord, lettersState) {
    if (!US.pay(US.EMPTY_ROOM_RENT)) return US.finish(instance, "upper.story.room", "noMoney", "bad", { rent: US.EMPTY_ROOM_RENT });
    US.configureEmptyRoom(landlord);
    US.rep(US.LOC.upper, 2, "upperRareRoomRented"); US.rel(landlord, { familiarity: 4, affinity: 2, trust: 2 });
    setup.ContextEvents.startThread("upperEmptyRoomReturn", {
        landlordId: landlord && landlord.id, lettersState: lettersState || "unknown", startedDay: US.day(), eligibleDay: US.day() + setup.RNG.int(6, 12, "upper-empty-room-return")
    });
    US.flag("upperEmptyRoom", `rented:${lettersState || "unknown"}`);
    US.finish(instance, "upper.story.room", "rented", "good", { rent: US.EMPTY_ROOM_RENT });
};
US.openEmptyRoomLetters = function (instance, landlord) {
    setup.ContextEvents.openScene(setup.t("upper.story.room.letters.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.room.letters.lead", { landlord: US.name(landlord), rent: US.EMPTY_ROOM_RENT }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.letters.choice.keep"), () => US.rentEmptyRoom(instance, landlord, "kept"));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.letters.choice.council"), () => {
            US.rep(US.LOC.council, 2, "upperLettersCouncil"); US.rep(US.LOC.upper, -1, "upperLettersCouncil");
            US.publish("roomLettersCouncil", "upper.rumour.room.lettersCouncil", null, ["upper", "crime", "politics"], 4, {}, { reliability: "uncertain", gazetteVisibility: 0 });
            US.rentEmptyRoom(instance, landlord, "council");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.letters.choice.destroy"), () => US.rentEmptyRoom(instance, landlord, "destroyed"));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.letters.choice.refuse"), () => {
            US.rel(landlord, { familiarity: 2, affinity: -1 }); US.flag("upperEmptyRoom", "refusedAfterLetters"); US.finish(instance, "upper.story.room", "refused", "neutral", {});
        });
    }, "upper-empty-room-letters-modal");
};
US.openEmptyRoom = function (instance) {
    const landlord = US.person(instance.actorIds && instance.actorIds[0]);
    setup.ContextEvents.openScene(setup.t("upper.story.room.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.room.lead", { landlord: US.name(landlord), rent: US.EMPTY_ROOM_RENT }));
        setup.ContextEvents.answers(content, instance);
        const actions = US.actions(content);
        const asked = id => setup.ContextEvents.asked(instance, id);
        const answer = (id, key) => setup.ContextEvents.ask(instance, id, `upper.story.room.answer.${key}`, setup.ContextEvents.withGenders(instance, { landlord: US.name(landlord) }));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.choice.rent", { rent: US.EMPTY_ROOM_RENT }), () => US.rentEmptyRoom(instance, landlord, "unknown"));
        if (!asked("inspect")) setup.ContextEvents.addButton(actions, setup.t("upper.story.room.choice.inspect"), () => {
            const result = US.resolve(landlord, "upperEmptyRoomInspect", 8, ["observation", "appraisal", "reasoning"], "social", US.LOC.upper);
            if (result.success) return US.openEmptyRoomLetters(instance, landlord);
            answer("inspect", "inspectionNothing");
        }, { className: "is-discussion" });
        if (!asked("ask")) setup.ContextEvents.addButton(actions, setup.t("upper.story.room.choice.ask"), () => {
            const result = US.resolve(landlord, "upperEmptyRoomAsk", 9, ["empathy", "persuasion", "streetwise"], "social", US.LOC.upper);
            if (result.success) return US.openEmptyRoomLetters(instance, landlord);
            US.rel(landlord, { familiarity: 2, trust: -1 }); answer("ask", "landlordEvasive");
        }, { className: "is-discussion" });
        if (!asked("search")) setup.ContextEvents.addButton(actions, setup.t("upper.story.room.choice.search"), () => {
            const result = US.resolve(landlord, "upperEmptyRoomSearch", 10, ["streetwise", "reasoning", "empathy"], "social", US.LOC.upper);
            if (result.success) return US.openEmptyRoomLetters(instance, landlord);
            answer("search", "formerNotFound");
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.room.choice.refuse"), () => { US.flag("upperEmptyRoom", "refused"); US.finish(instance, "upper.story.room", "refused", "neutral", {}); });
    }, "upper-empty-room-modal");
};
US.openEmptyRoomReturn = function (instance) {
    const thread = US.thread("upperEmptyRoomReturn");
    const landlord = US.person(thread && thread.landlordId);
    const former = US.person(instance.actorIds && instance.actorIds[0]);
    if (!thread) return US.finish(instance, "upper.story.room.return", "gone", "neutral", {});
    setup.ContextEvents.openScene(setup.t("upper.story.room.return.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.room.return.lead", { former: US.name(former) }));
        const actions = US.actions(content);
        if (thread.lettersState === "kept") {
            setup.ContextEvents.addButton(actions, setup.t("upper.story.room.return.choice.return"), () => {
                setup.ContextEvents.closeThread("upperEmptyRoomReturn", "lettersReturned"); US.rel(former, { familiarity: 5, affinity: 6, trust: 8, respect: 4 }); US.favor(former, "upperFormerTenantLetters");
                US.flag("upperEmptyRoomReturn", "lettersReturned"); US.finish(instance, "upper.story.room.return", "lettersReturned", "good", { former: US.name(former) });
            });
            setup.ContextEvents.addButton(actions, setup.t("upper.story.room.return.choice.deny"), () => {
                const result = US.resolve(former, "upperLettersDeny", 10, ["deception", "composure", "streetwise"], "social", US.LOC.upper);
                setup.ContextEvents.closeThread("upperEmptyRoomReturn", result.success ? "denied" : "caughtLying");
                US.rel(former, result.success ? { trust: -2 } : { affinity: -7, trust: -10, respect: -5 });
                US.finish(instance, "upper.story.room.return", result.success ? "denied" : "caughtLying", result.success ? "neutral" : "bad", { former: US.name(former) });
            });
            setup.ContextEvents.addButton(actions, setup.t("upper.story.room.return.choice.sell"), () => {
                setup.Economy.credit(9); setup.ContextEvents.closeThread("upperEmptyRoomReturn", "lettersSold"); US.rel(former, { affinity: -10, trust: -12 });
                const buyer = US.pick(US.LOC.upper, [former && former.id, landlord && landlord.id]); US.rel(buyer, { familiarity: 4, affinity: 3, trust: 4 }); US.favor(buyer, "upperLettersSold");
                US.publish("roomLettersSold", "upper.rumour.room.lettersSold", null, ["upper", "blackmail", "social"], 5, { buyer: US.name(buyer) }, { reliability: "uncertain", gazetteVisibility: 0 });
                US.finish(instance, "upper.story.room.return", "lettersSold", "good", { amount: 9 });
            });
        } else {
            setup.ContextEvents.addButton(actions, setup.t("upper.story.room.return.choice.truth"), () => {
                setup.ContextEvents.closeThread("upperEmptyRoomReturn", "truthTold");
                US.rel(former, thread.lettersState === "council" ? { familiarity: 5, affinity: -2, trust: -1 } : { familiarity: 4, trust: 1 });
                US.finish(instance, "upper.story.room.return", "truthTold", "neutral", { former: US.name(former) });
            });
            setup.ContextEvents.addButton(actions, setup.t("upper.story.room.return.choice.dismiss"), () => {
                setup.ContextEvents.closeThread("upperEmptyRoomReturn", "dismissed"); US.rel(former, { familiarity: 4, affinity: -5, trust: -7, respect: -3 });
                US.finish(instance, "upper.story.room.return", "dismissed", "bad", { former: US.name(former) });
            });
        }
    }, "upper-empty-room-return-modal");
};

/* ------------------------------------------------------------------
 * 4. The private dinner — permanent residents only.
 * ------------------------------------------------------------------ */
US.privateDinnerPolicy = function () {
    const options = [
        { id: "food", sector: "food", amount: 2, key: "upper.story.dinner.policy.food" },
        { id: "water", sector: "water", amount: 2, key: "upper.story.dinner.policy.water" },
        { id: "tools", sector: "tools", amount: 2, key: "upper.story.dinner.policy.tools" }
    ];
    return options[Math.abs(setup.Utils.stringHash(`upper-dinner-policy:${US.day()}`)) % options.length];
};
US.startDinnerThread = function (host, buyer, policy, outcome) {
    return setup.ContextEvents.startThread("upperPrivateDinner", {
        hostId: host && host.id, buyerId: buyer && buyer.id, policyId: policy.id, sector: policy.sector,
        outcome, startedDay: US.day(), eligibleDay: US.day() + setup.RNG.int(2, 4, "upper-dinner-announcement")
    });
};
US.openPrivateDinner = function (instance) {
    const host = US.person(instance.actorIds && instance.actorIds[0]);
    const buyer = US.person(instance.actorIds && instance.actorIds[1]);
    const policy = US.privateDinnerPolicy();
    setup.ContextEvents.openScene(setup.t("upper.story.dinner.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.dinner.lead", { host: US.name(host), policy: setup.t(policy.key) }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.dinner.choice.profit"), () => {
            if (!US.pay(6)) return US.finish(instance, "upper.story.dinner", "noMoney", "bad", { amount: 6 });
            US.rep(US.LOC.upper, 3, "upperDinnerProfit"); US.rep(US.LOC.lower, -3, "upperDinnerProfit"); US.rel(host, { familiarity: 5, affinity: 4, trust: 5, respect: 3 });
            US.startDinnerThread(host, buyer, policy, "profit"); US.flag("upperPrivateDinner", `profit:${policy.id}`);
            US.finish(instance, "upper.story.dinner", "profit", "good", { amount: 6, host: US.name(host) });
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.dinner.choice.warn"), () => {
            US.rep(US.LOC.lower, 5, "upperDinnerWarnPoor"); US.rep(US.LOC.upper, -4, "upperDinnerWarnPoor"); US.rel(host, { familiarity: 5, affinity: -7, trust: -9, respect: -3 });
            US.startDinnerThread(host, buyer, policy, "warned"); US.flag("upperPrivateDinner", `warned:${policy.id}`);
            US.publish("dinnerLeakLower", "upper.rumour.dinner.warned", null, ["economy", "class", policy.sector], 6, {}, { locations: [US.LOC.lower, US.LOC.market], reliability: "credible", gazetteVisibility: 0 });
            US.finish(instance, "upper.story.dinner", "warned", "neutral", { host: US.name(host) });
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.dinner.choice.sell", { buyer: US.name(buyer) }), () => {
            setup.Economy.credit(8); US.rep(US.LOC.upper, -1, "upperDinnerSoldInfo"); US.rel(buyer, { familiarity: 5, affinity: 5, trust: 6, respect: 3 }); US.favor(buyer, "upperDinnerInformation");
            US.startDinnerThread(host, buyer, policy, "sold"); US.flag("upperPrivateDinner", `sold:${policy.id}`);
            US.finish(instance, "upper.story.dinner", "sold", "good", { amount: 8, buyer: US.name(buyer) });
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.dinner.choice.council"), () => {
            US.rep(US.LOC.council, 5, "upperDinnerReported"); US.rep(US.LOC.upper, -5, "upperDinnerReported"); US.rel(host, { familiarity: 5, affinity: -9, trust: -11, respect: -4 });
            US.startDinnerThread(host, buyer, policy, "council"); US.flag("upperPrivateDinner", `council:${policy.id}`);
            US.publish("dinnerCouncilLeak", "upper.rumour.dinner.council", "upper.gazette.dinner.council", ["politics", "upper", "scandal"], 7, {}, { valence: -1 });
            US.finish(instance, "upper.story.dinner", "council", "neutral", {});
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.dinner.choice.silent"), () => {
            US.rel(host, { familiarity: 3, affinity: 1, trust: 2 }); US.startDinnerThread(host, buyer, policy, "silent"); US.flag("upperPrivateDinner", `silent:${policy.id}`);
            US.finish(instance, "upper.story.dinner", "silent", "neutral", { host: US.name(host) });
        });
    }, "upper-private-dinner-modal");
};
US.openDinnerAnnouncement = function (instance) {
    const thread = US.thread("upperPrivateDinner");
    if (!thread) return US.finish(instance, "upper.story.dinner.after", "gone", "neutral", {});
    const policyKey = `upper.story.dinner.policy.${thread.policyId}`;
    setup.ContextEvents.closeThread("upperPrivateDinner", thread.outcome);
    const impacts = {}; impacts[thread.sector] = thread.outcome === "warned" ? 1 : 2;
    ULSA.influence(`upper-policy-${thread.policyId}-${US.day()}`, impacts, thread.outcome === "warned" ? 3 : 6);
    if (thread.outcome === "profit") setup.Economy.credit(16);
    US.publish(`policy-${thread.policyId}`, "upper.rumour.dinner.announcement", "upper.gazette.dinner.announcement", ["economy", "policy", thread.sector], 8, { policy: setup.t(policyKey) }, { valence: -1, durationDays: 10 });
    US.finish(instance, "upper.story.dinner.after", thread.outcome === "profit" ? "profit" : thread.outcome, thread.outcome === "profit" ? "good" : "neutral", {
        policy: setup.t(policyKey), amount: thread.outcome === "profit" ? 16 : 0
    });
};

/* ------------------------------------------------------------------
 * 5. The notable's adult son.
 * ------------------------------------------------------------------ */
US.prepareNotableFamily = function (parent, son) {
    if (!parent || !son) return;
    if (setup.NPC && typeof setup.NPC.addMutualRole === "function") {
        setup.NPC.addMutualRole(parent, son, "parent", "child", { familiarity: 80, affinity: 28, trust: 50 }, { familiarity: 80, affinity: 24, trust: 42 });
    }
    const familyId = parent.familyId || son.familyId || `upper-notable-${parent.id}`;
    parent.familyId = familyId; son.familyId = familyId;
    parent.homeLocation = US.LOC.upper; son.homeLocation = US.LOC.upper;
};
US.notableOutcome = function (instance, parent, son, victim, outcome, tone, values) {
    US.flag("upperNotableSon", outcome);
    US.finish(instance, "upper.story.notable", outcome, tone, Object.assign({ parent: US.name(parent), son: US.name(son), victim: US.name(victim) }, values || {}));
};
US.openNotableInformed = function (instance, parent, son, victim) {
    setup.ContextEvents.openScene(setup.t("upper.story.notable.truth.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.notable.truth.lead", { parent: US.name(parent), son: US.name(son), victim: US.name(victim) }));
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.family"), () => {
            US.rep(US.LOC.upper, 4, "upperNotableProtected"); US.rep(US.LOC.lower, -4, "upperNotableProtected");
            US.rel(parent, { familiarity: 6, affinity: 7, trust: 8, respect: 5 }); US.rel(son, { familiarity: 5, affinity: 5, trust: 6 }); US.rel(victim, { affinity: -10, trust: -12, respect: -6 }); US.favor(parent, "upperNotableProtected");
            US.publish("notableProtected", "upper.rumour.notable.protected", null, ["class", "violence", "upper"], 6, { son: US.name(son) }, { reliability: "credible", gazetteVisibility: 0 });
            US.notableOutcome(instance, parent, son, victim, "family", "good");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.victim"), () => {
            US.rep(US.LOC.upper, -5, "upperNotableAccused"); US.rep(US.LOC.lower, 5, "upperWorkerDefended"); US.rep(US.LOC.council, 2, "upperNotableAccused");
            US.rel(parent, { affinity: -10, trust: -11, respect: -7 }); US.rel(son, { affinity: -12, trust: -12, respect: -8 }); US.rel(victim, { familiarity: 6, affinity: 8, trust: 9, respect: 6 });
            US.publish("notableCharged", "upper.rumour.notable.charged", "upper.gazette.notable.charged", ["class", "violence", "justice"], 8, { son: US.name(son) }, { valence: -1 });
            US.notableOutcome(instance, parent, son, victim, "victim", "neutral");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.compensate"), () => {
            const result = US.resolve(parent, "upperNotableCompensation", 10, ["persuasion", "oratory", "empathy", "commerce"], "social", US.LOC.upper);
            if (result.success) {
                US.rep(US.LOC.lower, 2, "upperNotableCompensated"); US.rep(US.LOC.upper, 1, "upperNotableCompensated"); US.rel(victim, { affinity: 4, trust: 4 }); US.rel(parent, { trust: 2, respect: 3 });
                US.publish("notableCompensation", "upper.rumour.notable.compensation", null, ["class", "violence", "social"], 5, {}, { reliability: "confirmed", locations: [US.LOC.upper, US.LOC.lower], gazetteVisibility: 0 });
                US.notableOutcome(instance, parent, son, victim, "compensated", "good", { amount: 12 });
            } else {
                US.rel(parent, { affinity: -4, trust: -3 }); US.notableOutcome(instance, parent, son, victim, "compensationFailed", "bad");
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.bribe"), () => {
            const result = US.resolve(parent, "upperNotableBribe", 10, ["commerce", "deception", "intimidation"], "social", US.LOC.upper);
            if (result.success) {
                setup.Economy.credit(10); US.rep(US.LOC.upper, 3, "upperNotableBribe"); US.rep(US.LOC.lower, -4, "upperNotableBribe"); US.rel(parent, { familiarity: 6, trust: 4, respect: 1 }); US.rel(victim, { affinity: -8, trust: -10 });
                US.notableOutcome(instance, parent, son, victim, "bribed", "good", { amount: 10 });
            } else {
                US.rep(US.LOC.upper, -2, "upperNotableBribeFailed"); US.rel(parent, { affinity: -6, trust: -7, respect: -4 }); US.notableOutcome(instance, parent, son, victim, "bribeFailed", "bad");
            }
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.neutral"), () => {
            US.rel(parent, { familiarity: 2, trust: -1 }); US.rel(victim, { familiarity: 2, trust: -1 });
            US.notableOutcome(instance, parent, son, victim, "neutral", "neutral");
        });
    }, "upper-notable-truth-modal");
};
US.openNotableSon = function (instance) {
    const parent = US.person(instance.actorIds && instance.actorIds[0]);
    const son = US.person(instance.actorIds && instance.actorIds[1]);
    const victim = US.person(instance.actorIds && instance.actorIds[2]);
    US.prepareNotableFamily(parent, son);
    setup.ContextEvents.openScene(setup.t("upper.story.notable.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("upper.story.notable.lead", { parent: US.name(parent), son: US.name(son), victim: US.name(victim) }));
        setup.ContextEvents.answers(content, instance);
        const actions = US.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.family"), () => {
            US.rep(US.LOC.upper, 4, "upperNotableProtectedBlind"); US.rep(US.LOC.lower, -5, "upperNotableProtectedBlind"); US.rel(parent, { affinity: 7, trust: 8, respect: 4 }); US.rel(victim, { affinity: -10, trust: -12 }); US.favor(parent, "upperNotableProtectedBlind");
            US.notableOutcome(instance, parent, son, victim, "family", "good");
        });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.victim"), () => {
            US.rep(US.LOC.upper, -5, "upperNotableAccusedBlind"); US.rep(US.LOC.lower, 4, "upperWorkerDefendedBlind"); US.rel(parent, { affinity: -9, trust: -10 }); US.rel(victim, { affinity: 7, trust: 8 });
            US.publish("notableCharged", "upper.rumour.notable.charged", "upper.gazette.notable.charged", ["class", "violence", "justice"], 8, { son: US.name(son) }, { valence: -1 });
            US.notableOutcome(instance, parent, son, victim, "victim", "neutral");
        });
        if (!setup.ContextEvents.asked(instance, "investigate")) setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.investigate"), () => {
            const result = US.resolve(victim, "upperNotableInvestigate", 8, ["observation", "empathy", "reasoning"], "social", US.LOC.upper);
            if (result.success) return US.openNotableInformed(instance, parent, son, victim);
            setup.ContextEvents.ask(instance, "investigate", "upper.story.notable.answer.investigationUnclear", setup.ContextEvents.withGenders(instance, { parent: US.name(parent), son: US.name(son), victim: US.name(victim) }));
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.compensate"), () => US.openNotableInformed(instance, parent, son, victim));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.bribe"), () => US.openNotableInformed(instance, parent, son, victim));
        setup.ContextEvents.addButton(actions, setup.t("upper.story.notable.choice.neutral"), () => US.notableOutcome(instance, parent, son, victim, "neutral", "neutral"));
    }, "upper-notable-modal");
};

/* ------------------------------------------------------------------
 * Context-event registration.
 * ------------------------------------------------------------------ */
if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const once = definition => setup.ContextEvents.register(Object.assign({
        repeatPolicy: "once", difficultyTone: "neutral",
        trigger: { locationIds: [US.LOC.upper], sources: ["travel", "wait", "ambient", "smallAction"] }
    }, definition));

    once({
        id: "upper_mycelium_wall", family: "upper_long_story", weight: 10,
        isEligible: () => setup.UpperDistrict.hasAccess() && !US.thread("upperMyceliumWall"),
        createInstance() {
            const owner = US.pick(US.LOC.upper, [], person => Number(person.age) >= 30);
            return owner ? { actorIds: [owner.id] } : null;
        },
        open: US.openWall
    });
    setup.ContextEvents.register({
        id: "upper_mycelium_wall_follow", family: "upper_long_story", repeatPolicy: "repeatable", difficultyTone: "bad", weight: 70,
        trigger: { locationIds: [US.LOC.upper], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => US.after(US.thread("upperMyceliumWall")),
        createInstance() { const t = US.thread("upperMyceliumWall"); return t ? { actorIds: [t.ownerId].filter(Boolean) } : null; },
        open: US.openWallConsequence
    });
    once({
        id: "upper_empty_room", family: "upper_long_story", weight: 4,
        isEligible: () => setup.UpperDistrict.hasAccess() && !setup.UpperDistrict.isPermanentResident() && !US.thread("upperEmptyRoomReturn"),
        createInstance() {
            const landlord = US.pick(US.LOC.upper, [], person => Number(person.age) >= 30);
            return landlord ? { actorIds: [landlord.id] } : null;
        },
        open: US.openEmptyRoom
    });
    setup.ContextEvents.register({
        id: "upper_empty_room_return", family: "upper_long_story", repeatPolicy: "repeatable", difficultyTone: "neutral", weight: 65,
        trigger: { locationIds: [US.LOC.upper], sources: ["travel", "wait", "ambient", "smallAction", "sleep"] },
        isEligible: () => US.after(US.thread("upperEmptyRoomReturn")),
        createInstance() {
            const t = US.thread("upperEmptyRoomReturn");
            if (!t) return null;
            const former = US.pick(US.LOC.upper, [t.landlordId], person => Number(person.age) >= 22);
            return former ? { actorIds: [former.id, t.landlordId].filter(Boolean) } : null;
        },
        open: US.openEmptyRoomReturn
    });
    once({
        id: "upper_private_dinner", family: "upper_long_story", weight: 8,
        isEligible: () => setup.UpperDistrict.isPermanentResident() && !US.thread("upperPrivateDinner"),
        createInstance() {
            const host = US.pick(US.LOC.upper, [], person => Number(person.age) >= 30);
            const buyer = US.pick(US.LOC.market, [host && host.id], person => ["vendor", "dealer", "fence", "storekeeper"].includes(person.occupation));
            return host && buyer ? { actorIds: [host.id, buyer.id] } : null;
        },
        open: US.openPrivateDinner
    });
    setup.ContextEvents.register({
        id: "upper_private_dinner_announcement", family: "upper_long_story", repeatPolicy: "repeatable", difficultyTone: "neutral", weight: 75,
        trigger: { locationIds: [4, 10, 11, 13], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => US.after(US.thread("upperPrivateDinner")),
        createInstance() { const t = US.thread("upperPrivateDinner"); return t ? { actorIds: [t.hostId, t.buyerId].filter(Boolean) } : null; },
        open: US.openDinnerAnnouncement
    });
    once({
        id: "upper_notable_son", family: "upper_long_story", weight: 10,
        isEligible: () => setup.UpperDistrict.hasAccess(),
        createInstance() {
            const parent = US.pick(US.LOC.upper, [], person => Number(person.age) >= 40);
            const son = US.pick(US.LOC.upper, [parent && parent.id], person => person.sex === "male" && Number(person.age) >= 18 && Number(person.age) <= 34);
            const victim = US.pick(US.LOC.lower, [parent && parent.id, son && son.id], person => Number(person.age) >= 20);
            return parent && son && victim ? { actorIds: [parent.id, son.id, victim.id] } : null;
        },
        open: US.openNotableSon
    });
}
