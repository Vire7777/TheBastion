"use strict";

/* Survival state, injuries, collapse, consumption and sidebar. */
setup.Survival.CONSUMPTION = {
    rationHunger: 36,
    rationThirst: 2,
    rondeHunger: 72,
    rondeThirst: 4,
    flaskThirst: 44,
    homeMealBase: 34,
    homeMealPerKitchenLevel: 8,
    filteredWaterBase: 44,
    filteredWaterPerLevel: 6
};

setup.Survival.INJURY_BODY_PARTS = {
    acidBurn: ["arm", "hand", "torso", "leg", "face", "eye"],
    cut: ["hand", "arm", "leg", "torso", "eye"],
    fuelBurn: ["arm", "torso", "leg", "face", "eye"],
    crush: ["hand", "arm", "leg", "foot", "torso"],
    steamBurn: ["arm", "torso", "face", "eye"],
    laceration: ["hand", "arm", "leg", "torso", "eye"],
    bruise: ["arm", "leg", "torso", "head"]
};

setup.Survival.ACQUIRED_TRAITS = {
    oneLegged: {
        bodyParts: ["leg", "foot"],
        injuryTypes: ["crush", "laceration", "cut"]
    },
    oneArmed: {
        bodyParts: ["arm", "hand"],
        injuryTypes: ["crush", "laceration", "cut", "fuelBurn", "acidBurn"]
    },
    blindInOneEye: {
        bodyParts: ["eye", "face"],
        injuryTypes: ["acidBurn", "fuelBurn", "steamBurn", "laceration", "cut"]
    }
};

setup.Survival.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.Survival.ensure = function (options) {
    Object.entries(setup.Survival.NEED_DEFAULTS).forEach(([key, fallback]) => {
        const value = Number(setup.PlayerState.get(key, fallback));
        setup.PlayerState.setStat(key, Number.isFinite(value) ? value : fallback);
    });

    setup.PlayerState.setInjuries(
        setup.PlayerState.injuries().filter(injury => injury && Number(injury.severity) > 0)
    );

    const state = setup.PlayerState.ensureObject("survivalState", {});
    state.injurySerial = Math.max(0, Number(state.injurySerial) || 0);
    state.lastRecoveryDay = Math.max(1, Number(state.lastRecoveryDay) || setup.WorldState.currentDay());
    state.lastConsumptionResult = state.lastConsumptionResult || null;
    state.sleeping = Boolean(state.sleeping);
    state.sleepQuality = setup.Utils.clamp(Number(state.sleepQuality) || 0, 0, 100);
    state.rescuesUsed = Math.max(0, Number(state.rescuesUsed) || 0);
    state.medicalDebt = state.medicalDebt && typeof state.medicalDebt === "object" ? state.medicalDebt : {};
    /* Every rescue is a separate invoice: the second visit must not make its
       *new* charge due on the first visit's deadline. Keep the aggregate fields
       used by the existing infirmary and sidebar interfaces. */
    if (!Array.isArray(state.medicalDebt.invoices)) {
        const legacyAmount = Math.max(0, Math.floor(Number(state.medicalDebt.amount) || 0));
        state.medicalDebt.invoices = legacyAmount ? [{
            amount: legacyAmount,
            deadlineMinute: Math.max(0, Math.floor(Number(state.medicalDebt.deadlineMinute) || 0)),
            rescueNumber: Math.max(1, Math.floor(Number(state.medicalDebt.rescueNumber) || 1))
        }] : [];
    }
    state.medicalDebt.invoices = state.medicalDebt.invoices.map(invoice => ({
        amount: Math.max(0, Math.floor(Number(invoice && invoice.amount) || 0)),
        deadlineMinute: Math.max(0, Math.floor(Number(invoice && invoice.deadlineMinute) || 0)),
        rescueNumber: Math.max(1, Math.floor(Number(invoice && invoice.rescueNumber) || 1))
    })).filter(invoice => invoice.amount > 0).sort((a, b) => a.deadlineMinute - b.deadlineMinute);
    state.medicalDebt.amount = state.medicalDebt.invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    state.medicalDebt.deadlineMinute = state.medicalDebt.invoices.length ? state.medicalDebt.invoices[0].deadlineMinute : 0;
    state.medicalDebt.lastCharge = state.medicalDebt.amount
        ? Math.max(0, Math.floor(Number(state.medicalDebt.lastCharge) || 0)) : 0;
    state.medicalDebt.rescueNumber = state.medicalDebt.amount
        ? Math.max(0, Math.floor(Number(state.medicalDebt.rescueNumber) || 0)) : 0;
    state.expelled = Boolean(state.expelled);
    state.pendingCollapse = state.pendingCollapse || null;
    state.lastCollapseReason = state.lastCollapseReason || null;
    state.collapseScheduled = Boolean(state.collapseScheduled);
    state.lastCollapseCheckMinute = Number.isFinite(Number(state.lastCollapseCheckMinute)) ? Number(state.lastCollapseCheckMinute) : -1;
    state.suppressCritical = Boolean(state.suppressCritical);
    state.dead = Boolean(state.dead);
    state.dailyRecovery = state.dailyRecovery && typeof state.dailyRecovery === "object" ? state.dailyRecovery : {};
    state.lastInterruptedActivity = state.lastInterruptedActivity || null;
    state.illness = state.illness && typeof state.illness === "object" && Number(state.illness.severity) > 0
        ? state.illness
        : null;

    if (!(options && options.skipRecovery)) setup.Survival.recoverDaily();
    return state;
};

setup.Survival.needLevel = function (value) {
    const safe = setup.Utils.clamp(Number(value) || 0, 0, 100);
    if (safe < 20) return 0;
    if (safe < 45) return 1;
    if (safe < 70) return 2;
    if (safe < 90) return 3;
    if (safe < 100) return 4;
    return 5;
};

setup.Survival.needStateKey = function (need, value) {
    return `survival.${need}.state.${setup.Survival.needLevel(value)}`;
};

setup.Survival.adjustNeed = function (need, amount) {
    setup.Survival.ensure();
    let delta = Number(amount || 0);
    if (need === "stress") return setup.PlayerState.adjustStress(delta);
    setup.PlayerState.setStat(need, setup.PlayerState.stat(need) + delta);
    return setup.PlayerState.stat(need);
};

setup.Survival.activeInjuries = function () {
    setup.Survival.ensure();
    return setup.PlayerState.injuries()
        .filter(injury => Number(injury.severity) > 0)
        .sort((first, second) => Number(second.severity) - Number(first.severity));
};

setup.Survival.mostSevereInjury = function (source) {
    const injuries = setup.Survival.activeInjuries();
    return injuries.find(injury => !source || injury.source === source) || null;
};

setup.Survival.injurySeverityLevel = function (severity) {
    const value = Number(severity) || 0;
    if (value < 16) return "minor";
    if (value < 31) return "moderate";
    if (value < 46) return "serious";
    return "critical";
};

setup.Survival.injuryLabel = function (injury) {
    if (!injury) return setup.t("survival.injury.none");
    const base = setup.t("survival.injury.summary", {
        severity: setup.t(`survival.injury.severity.${setup.Survival.injurySeverityLevel(injury.severity)}`),
        type: setup.t(`survival.injury.type.${injury.type}`),
        bodyPart: setup.t(`survival.bodyPart.${injury.bodyPart}`)
    });
    // The old saved `treated` boolean already describes genuine care; new
    // saves also specify which type. A healed injury is removed as before.
    if (!injury.treated) return base;
    const kind = ["dressing", "deep"].includes(injury.careKind) ? injury.careKind : "other";
    return `${base} — ${setup.t(`survival.injury.care.${kind}`)}`;
};

setup.Survival.injuryResultText = function (injury) {
    if (!injury) return "";
    const base = setup.Survival.injuryLabel(injury);
    if (!injury.acquiredTrait) return base;
    return setup.t("survival.injury.withPermanentTrait", {
        injury: base,
        trait: setup.CharacterCreation.label("traits", injury.acquiredTrait)
    });
};

setup.Survival.randomBodyPart = function (type, severity) {
    const pool = [...(setup.Survival.INJURY_BODY_PARTS[type] || ["torso"])]
        .filter(part => Number(severity) >= 40 || part !== "eye");
    return setup.Utils.pick(pool.length ? pool : ["torso"]);
};

setup.Survival.addAcquiredTrait = function (traitId) {
    const character = setup.CharacterCreation.ensureCharacter();
    character.traits = Array.isArray(character.traits) ? character.traits : [];
    if (character.traits.includes(traitId)) return false;
    character.traits.push(traitId);
    return true;
};

setup.Survival.maybeAcquirePermanentTrait = function (injury, options) {
    const settings = options || {};
    if (settings.skipPermanentCheck || Number(injury.severity) < 45) return null;
    if (settings.outcome && settings.outcome !== "disaster") return null;

    const candidates = Object.entries(setup.Survival.ACQUIRED_TRAITS)
        .filter(([, definition]) => (
            definition.bodyParts.includes(injury.bodyPart)
            && definition.injuryTypes.includes(injury.type)
        ));
    if (!candidates.length) return null;

    const baseChance = setup.Utils.clamp(6 + ((Number(injury.severity) - 45) * 2), 6, 28);
    const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(baseChance)
        : baseChance;
    if (setup.Utils.randomInt(1, 100) > chance) return null;

    const [traitId] = setup.Utils.pick(candidates);
    return setup.Survival.addAcquiredTrait(traitId) ? traitId : null;
};

setup.Survival.addInjury = function (type, severity, options) {
    const settings = options || {};
    const state = setup.Survival.ensure();
    const character = setup.CharacterCreation.ensureCharacter();
    let adjusted = Math.max(1, Math.round(Number(severity) || 1));

    if (character.traits.includes("tough") && !settings.skipTraitReduction) {
        adjusted = Math.max(1, Math.round(adjusted * 0.85));
    }
    if (character.traits.includes("frailConstitution") && !settings.skipTraitIncrease) {
        adjusted = Math.max(1, Math.round(adjusted * 1.15));
    }

    state.injurySerial += 1;
    const injury = {
        id: `injury-${state.injurySerial}`,
        type: type || "bruise",
        bodyPart: settings.bodyPart || setup.Survival.randomBodyPart(type, adjusted),
        severity: adjusted,
        source: settings.source || "unknown",
        day: Number(settings.day) || Number(setup.WorldState.currentDay()) || 1,
        lastRecoveryDay: Number(settings.lastRecoveryDay) || Number(setup.WorldState.currentDay()) || 1,
        treated: Boolean(settings.treated),
        careKind: settings.treated ? (settings.careKind || "care") : null,
        acquiredTrait: null
    };

    injury.acquiredTrait = setup.Survival.maybeAcquirePermanentTrait(injury, settings);
    setup.PlayerState.injuries().push(injury);

    if (!settings.skipImmediateEffects) {
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) - Math.max(1, Math.round(adjusted * 0.32)), 0, 100));
        // Expedition incidents keep their physical injuries and stress, but
        // cannot increase the player's expedition-exempt fatigue gauge.
        if (!settings.skipFatigueIncrease)
            setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + Math.ceil(adjusted / 5), 0, 100));
        setup.Survival.adjustNeed("stress", Math.ceil(adjusted / 6));
        setup.Survival.scheduleCriticalCheck();
    }

    return injury;
};

setup.Survival.recoveryForDay = function (injury, day, record) {
    const data = record || {
        sleepHours: 6,
        sleepQualityTotal: 300,
        sleepQualityHours: 6,
        strain: 2,
        treatment: 0,
        hungerEnd: 50,
        thirstEnd: 50,
        fatigueEnd: 50
    };
    const severity = Number(injury.severity) || 0;
    let recovery = severity < 16 ? 5 : severity < 31 ? 3 : severity < 46 ? 1 : 0;
    const sleepHours = Number(data.sleepHours) || 0;
    const sleepQuality = data.sleepQualityHours > 0
        ? Number(data.sleepQualityTotal) / Number(data.sleepQualityHours)
        : 0;

    if (sleepHours >= 8) recovery += 5;
    else if (sleepHours >= 6) recovery += 3;
    else if (sleepHours >= 4) recovery += 1;
    else recovery -= 2;

    if (sleepQuality >= 65) recovery += 1;
    else if (sleepHours > 0 && sleepQuality < 25) recovery -= 1;

    const hunger = Number(data.hungerEnd) || 0;
    const thirst = Number(data.thirstEnd) || 0;
    if (hunger < 45 && thirst < 45) recovery += 2;
    if (hunger >= 70 || thirst >= 70) recovery -= 2;
    if (hunger >= 90 || thirst >= 90) recovery -= 3;

    const strain = Number(data.strain) || 0;
    if (strain >= 8) recovery -= 3;
    else if (strain >= 4) recovery -= 1;

    const treatedToday = Number(injury.lastTreatedDay) === Number(day) || Number(data.treatment) > 0;
    if (treatedToday) recovery += 5;
    else if (severity >= 31) recovery -= 1;

    recovery = Math.round(recovery);
    if (recovery > 0 && setup.Survival.hasPlayerTrait("slowRecovery")) {
        recovery = Math.max(1, Math.round(recovery * 0.65));
    }
    return recovery;
};

setup.Survival.recoverDaily = function () {
    const injuries = setup.PlayerState.injuries();
    const currentDay = setup.WorldState.currentDay();
    const state = setup.PlayerState.section("survivalState") || { dailyRecovery: {} };
    const history = state.dailyRecovery || {};

    injuries.forEach(injury => {
        const lastDay = Number(injury.lastRecoveryDay) || Number(injury.day) || currentDay;
        if (currentDay <= lastDay) return;
        for (let day = lastDay; day < currentDay; day += 1) {
            const recovery = setup.Survival.recoveryForDay(injury, day, history[String(day)]);
            if (recovery >= 0) injury.severity = Math.max(0, Number(injury.severity) - recovery);
            else injury.severity = Math.min(60, Number(injury.severity) + Math.abs(recovery));
        }
        injury.lastRecoveryDay = currentDay;
    });

    setup.PlayerState.setInjuries(injuries.filter(injury => Number(injury.severity) > 0));
    Object.keys(history).forEach(key => {
        if (Number(key) < currentDay - 8) delete history[key];
    });
};

// This is a forecast, not a countdown. Actual daily recovery also depends
// on sleep, nutrition, effort, and traits, so show an indicative range only.
setup.Survival.estimateInjuryRecovery = function (injury) {
    if (!injury || !(Number(injury.severity) > 0)) return { min: 0, max: 0 };
    const today = Number(setup.WorldState.currentDay()) || 1;
    const scenarios = [
        { sleepHours: 8, sleepQualityTotal: 600, sleepQualityHours: 8,
          hungerEnd: 30, thirstEnd: 30, fatigueEnd: 30, strain: 0, treatment: 0 },
        { sleepHours: 6, sleepQualityTotal: 330, sleepQualityHours: 6,
          hungerEnd: 50, thirstEnd: 50, fatigueEnd: 45, strain: 2, treatment: 0 }
    ];
    const estimate = record => {
        let severity = Number(injury.severity);
        for (let days = 1; days <= 90; days++) {
            const sample = { ...injury, severity };
            const recovery = setup.Survival.recoveryForDay(sample, today + days - 1, record);
            // Rest alone may not heal severe injuries in poor conditions.
            if (recovery <= 0) return null;
            severity = Math.max(0, severity - recovery);
            if (severity <= 0) return days;
        }
        return null;
    };
    const fastest = estimate(scenarios[0]);
    const ordinary = estimate(scenarios[1]);
    if (!fastest || !ordinary) return null;
    return { min: Math.min(fastest, ordinary), max: Math.max(fastest, ordinary) };
};

setup.Survival.injuryPrognosis = function (injury) {
    if (!injury || !(Number(injury.severity) > 0)) return setup.t("survival.injury.none");
    const days = setup.Survival.estimateInjuryRecovery(injury);
    if (!days) return setup.t("survival.injury.forecast.uncertain");
    if (days.min === days.max) return setup.t(days.min === 1 ? "survival.injury.forecast.one" : "survival.injury.forecast.single", { days: days.min });
    return setup.t("survival.injury.forecast.range", { min: days.min, max: days.max });
};

setup.Survival.treatInjuries = function (amount, kind) {
    const remaining = Math.max(0, Number(amount) || 0);
    if (remaining <= 0) return 0;
    const injuries = setup.Survival.activeInjuries();
    let treatment = remaining;
    let healed = 0;

    injuries.forEach(injury => {
        if (treatment <= 0) return;
        const applied = Math.min(Number(injury.severity) || 0, treatment);
        injury.severity = Math.max(0, Number(injury.severity) - applied);
        injury.treated = true;
        injury.careKind = kind === "dressing" || kind === "deep" ? kind : "care";
        injury.lastTreatedDay = Number(setup.WorldState.currentDay()) || 1;
        injury.lastRecoveryDay = Number(setup.WorldState.currentDay()) || 1;
        treatment -= applied;
        healed += applied;
    });

    setup.PlayerState.set("injuries", setup.PlayerState.injuries().filter(injury => Number(injury.severity) > 0));
    setup.Survival.recordTreatment(healed, Number(setup.WorldState.currentDay()) || 1);
    if (setup.PlayerState.section("workshops") && typeof setup.PlayerState.section("workshops") === "object") {
        setup.PlayerState.section("workshops").injury = setup.Survival.mostSevereInjury("workshops");
    }
    return healed;
};

setup.Survival.injuryPenalty = function (context) {
    const totalSeverity = setup.Survival.activeInjuries()
        .reduce((sum, injury) => sum + Number(injury.severity || 0), 0);
    if (context === "work" || context === "physical") {
        return setup.Utils.clamp(totalSeverity / 7, 0, 24);
    }
    if (context === "stealth") {
        return setup.Utils.clamp(totalSeverity / 10, 0, 18);
    }
    return setup.Utils.clamp(totalSeverity / 22, 0, 8);
};

setup.Survival.collapseRisk = function () {
    const survivalState = setup.Survival.ensure();
    const endurance = setup.Survival.activitySkillValue("endurance");
    const health = setup.PlayerState.health();
    const injurySeverity = setup.Survival.activeInjuries().reduce((sum, injury) => sum + (Number(injury.severity) || 0), 0);
    const conditionModifier = Math.min(22, Math.max(0, 60 - health) * 0.35) + Math.min(14, injurySeverity / 8);
    const traitCollapseModifier = setup.TraitEffects && typeof setup.TraitEffects.collapseModifier === "function"
        ? setup.TraitEffects.collapseModifier()
        : 0;
    const constitutionModifier = -(endurance * 4) + traitCollapseModifier;
    const candidates = [];
    const addNeed = (reason, value, criticalChance) => {
        const need = Number(value) || 0;
        let chance = 0;
        if (need >= 100) chance = criticalChance;
        else if (need >= 97) chance = 42;
        else if (need >= 94) chance = 24;
        else if (need >= 90) chance = 9;
        else if (need >= 87) chance = 3;
        if (chance > 0) candidates.push({ reason, chance: setup.Utils.clamp(chance + conditionModifier + constitutionModifier, 1, 96) });
    };
    if (health <= 0) candidates.push({ reason: "health", chance: 100 });
    else if (health <= 15) candidates.push({ reason: "health", chance: setup.Utils.clamp(58 + conditionModifier + constitutionModifier, 10, 98) });
    else if (health <= 30) candidates.push({ reason: "health", chance: setup.Utils.clamp(20 + conditionModifier + constitutionModifier, 2, 80) });
    addNeed("thirst", setup.PlayerState.thirst(), 66);
    addNeed("hunger", setup.PlayerState.hunger(), 66);
    if (!survivalState.sleeping) addNeed("fatigue", setup.PlayerState.fatigue(), 70);
    return candidates.sort((a, b) => b.chance - a.chance)[0] || null;
};

setup.Survival.criticalReason = function () {
    return setup.Survival.ensure().pendingCollapse || null;
};

setup.Survival.scheduleCriticalCheck = function (options) {
    const state = setup.Survival.ensure();
    const settings = options || {};
    if (state.suppressCritical || state.dead || state.expelled || state.collapseScheduled || state.pendingCollapse) return false;
    const minute = setup.Survival.absoluteMinute();
    if (!settings.force && state.lastCollapseCheckMinute === minute) return false;
    state.lastCollapseCheckMinute = minute;
    const risk = setup.Survival.collapseRisk();
    const collapseChance = risk && setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(risk.chance)
        : (risk && risk.chance);
    if (!risk || setup.Utils.randomInt(1, 100) > collapseChance) return false;
    state.pendingCollapse = risk.reason;
    state.collapseScheduled = true;
    setTimeout(() => setup.Survival.resolveCollapse(), 0);
    return true;
};

/* Fatigue can schedule an asynchronous collapse just before the player
 * chooses to sleep. A real rest is the remedy: cancel ONLY that pending
 * fatigue collapse, never a thirst, hunger, injury or health crisis. */
setup.Survival.beginRest = function () {
    const state = setup.Survival.ensure({ skipRecovery: true });
    if (state.dead || state.expelled) return false;
    if (state.pendingCollapse === "fatigue") {
        state.pendingCollapse = null;
        state.collapseScheduled = false;
        state.lastCollapseCheckMinute = -1;
    }
    return true;
};

setup.Survival.medicalDebt = function () {
    return setup.Survival.ensure({ skipRecovery: true }).medicalDebt;
};

setup.Survival.medicalDebtDeadline = function () {
    const debt = setup.Survival.medicalDebt();
    if (!debt.amount || !debt.deadlineMinute) return null;
    const absolute = debt.deadlineMinute;
    return {
        day: Math.floor(absolute / 1440) + 1,
        hour: Math.floor((absolute % 1440) / 60),
        minute: absolute % 60
    };
};

setup.Survival.chargeRescueDebt = function (rescueNumber, rescueDay, staff) {
    const state = setup.Survival.ensure({ skipRecovery: true });
    const charge = setup.Survival.rescueDebtCharge(rescueNumber, rescueDay, staff);
    const debt = state.medicalDebt;
    const rescueId = Math.max(1, Math.floor(Number(rescueNumber) || 1));
    const grace = rescueId === 1
        ? setup.Survival.FIRST_RESCUE_DEBT_DEADLINE_MINUTES
        : setup.Survival.RESCUE_DEBT_DEADLINE_MINUTES;
    const newDeadline = setup.Survival.absoluteMinute() + grace;
    if (charge > 0) debt.invoices.push({ amount: charge, deadlineMinute: newDeadline, rescueNumber: rescueId });
    debt.invoices.sort((a, b) => a.deadlineMinute - b.deadlineMinute);
    debt.amount += charge;
    debt.lastCharge = charge;
    debt.rescueNumber = Math.max(debt.rescueNumber, rescueId);
    debt.deadlineMinute = debt.invoices.length ? debt.invoices[0].deadlineMinute : 0;
    return debt;
};

/* Several invoices can share the earliest deadline. Only that group must
 * be settled by that date; subsequent invoices keep their own grace period. */
setup.Survival.medicalDebtNextAmount = function () {
    const debt = setup.Survival.medicalDebt();
    return debt.invoices.filter(invoice => invoice.deadlineMinute === debt.deadlineMinute)
        .reduce((sum, invoice) => sum + invoice.amount, 0);
};

setup.Survival.payMedicalDebt = function (requestedAmount) {
    if (setup.GameTime.terminalState()) return 0;
    const debt = setup.Survival.medicalDebt();
    if (debt.amount <= 0) return 0;
    const requested = requestedAmount == null ? debt.amount : Math.max(0, Math.floor(Number(requestedAmount) || 0));
    const paid = Math.min(requested, debt.amount, Number(setup.Economy.tokens()) || 0);
    if (paid <= 0) return 0;
    setup.Economy.changeTokens(-paid);
    let remainingPayment = paid;
    for (const invoice of debt.invoices) {
        if (remainingPayment <= 0) break;
        const settled = Math.min(invoice.amount, remainingPayment);
        invoice.amount -= settled;
        remainingPayment -= settled;
    }
    debt.invoices = debt.invoices.filter(invoice => invoice.amount > 0);
    debt.amount = debt.invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    debt.deadlineMinute = debt.invoices.length ? debt.invoices[0].deadlineMinute : 0;
    if (!debt.amount) { debt.lastCharge = 0; debt.rescueNumber = 0; }
    setup.Survival.refreshUI();
    return paid;
};

setup.Survival.medicalDebtOverdue = function () {
    const debt = setup.Survival.medicalDebt();
    return debt.amount > 0 && debt.deadlineMinute > 0 && setup.Survival.absoluteMinute() >= debt.deadlineMinute;
};

setup.Survival.resolveMedicalDebtDeadline = function () {
    const state = setup.Survival.ensure({ skipRecovery: true });
    if (state.dead || state.expelled || !setup.Survival.medicalDebtOverdue()) return false;
    state.expelled = true;
    state.suppressCritical = true;
    if (typeof Engine !== "undefined" && typeof Engine.play === "function") Engine.play("BastionExpelled");
    return true;
};

setup.Survival.resolveCollapse = function () {
    const state = setup.Survival.ensure();
    const reason = state.pendingCollapse;
    state.collapseScheduled = false;
    if (!reason || state.suppressCritical || state.dead || state.expelled) return false;
    state.pendingCollapse = null;
    state.lastCollapseReason = reason;

    if (state.rescuesUsed >= setup.Survival.MAX_RESCUES) {
        state.dead = true;
        if (typeof Engine !== "undefined" && typeof Engine.play === "function") Engine.play("BastionDeath");
        return true;
    }

    /* Remember the day of collapse before the eight-hour emergency care.
     * Otherwise a late-night rescue could be billed at tomorrow's higher tier. */
    const rescueDay = setup.WorldState.currentDay();
    const staff = setup.InfirmaryDistrict?.hasMedicalStaffBenefits?.() === true;
    state.rescuesUsed += 1;
    state.suppressCritical = true;
    state.sleeping = true;
    state.sleepQuality = 55;
    setup.WorldState.setLocationId(3);
    setup.WorldState.setLocationKey(setup.World && setup.World.location ? setup.World.location(3).nameKey : "bastion.map.location.3");
    if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(480);
    state.sleeping = false;
    state.sleepQuality = 0;
    /* An older infirmary debt may expire while the player is unconscious.
     * In that case expulsion is already the terminal outcome; do not let the
     * recovery passage overwrite it or add a fresh rescue charge. */
    if (state.expelled) return true;
    setup.PlayerState.setHealth(Math.max(42, Number(setup.PlayerState.health()) || 0));
    setup.PlayerState.setHunger(42);
    setup.PlayerState.setThirst(30);
    setup.PlayerState.setFatigue(35);
    setup.PlayerState.adjustStress(8);
    setup.Survival.treatInjuries(10);
    setup.Survival.chargeRescueDebt(state.rescuesUsed, rescueDay, staff);
    state.suppressCritical = false;
    setup.Survival.refreshUI();
    if (typeof Engine !== "undefined" && typeof Engine.play === "function") Engine.play("BastionSurvivalRecovery");
    return true;
};

setup.Survival.interruptionSummary = function () {
    const info = setup.Survival.ensure().lastInterruptedActivity;
    if (!info) return "";
    return setup.t(info.showPay ? "survival.interruption.summaryPaid" : "survival.interruption.summaryUnpaid", {
        activity: info.label,
        completed: info.completedMinutes,
        planned: info.plannedMinutes,
        pay: info.pay
    });
};

setup.Survival.clearRecoveryInterruption = function () {
    setup.Survival.ensure().lastInterruptedActivity = null;
};

setup.Survival.recoveryWarningKey = function () {
    const state = setup.Survival.ensure();
    return state.rescuesUsed >= setup.Survival.MAX_RESCUES
        ? "survival.recovery.lastWarning"
        : "survival.recovery.warning";
};

setup.Survival.remainingRescues = function () {
    return Math.max(0, setup.Survival.MAX_RESCUES - setup.Survival.ensure().rescuesUsed);
};

setup.Survival.healthRecoveryMultiplier = function () {
    return setup.TraitEffects && typeof setup.TraitEffects.recoveryMultiplier === "function"
        ? setup.TraitEffects.recoveryMultiplier()
        : (setup.Survival.hasPlayerTrait("slowRecovery") ? 0.60 : 1);
};

setup.Survival.onTimeStep = function (minutes) {
    const survivalState = setup.Survival.ensure({ skipRecovery: true });
    const slices = Math.max(0, Number(minutes) || 0) / 15;
    if (slices <= 0) return;
    if (setup.Survival.resolveMedicalDebtDeadline()) return;
    const expeditionNeedsPaused = Boolean(survivalState.expeditionNeedsPaused);

    if (!expeditionNeedsPaused) Object.entries(setup.Survival.PASSIVE_PER_15_MINUTES).forEach(([need, rate]) => {
        /* Sleeping stops passive fatigue accumulation. Hunger and thirst still
         * rise, which prevents sleep from becoming a way to ignore survival. */
        const effectiveRate = need === "fatigue" && survivalState.sleeping ? 0 : rate;
        setup.PlayerState.setStat(need, setup.PlayerState.stat(need) + (effectiveRate * slices));
    });

    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    const fatigue = Number(setup.PlayerState.fatigue()) || 0;
    let damage = 0;
    damage += Math.max(0, hunger - 85) * 0.002 * slices;
    damage += Math.max(0, thirst - 80) * 0.006 * slices;
    if (!survivalState.sleeping) damage += Math.max(0, fatigue - 95) * 0.003 * slices;
    if (!expeditionNeedsPaused && damage > 0) {
        const deprivationMultiplier = setup.TraitEffects && typeof setup.TraitEffects.deprivationMultiplier === "function"
            ? setup.TraitEffects.deprivationMultiplier()
            : (setup.Survival.hasPlayerTrait("frailConstitution") ? 1.20 : 1);
        setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) - (damage * deprivationMultiplier), 0, 100));
    }

    const startAbsolute = setup.Survival.absoluteMinute() - Math.max(0, Number(minutes) || 0);
    const recordDay = Math.floor(Math.max(0, startAbsolute) / 1440) + 1;
    const record = setup.Survival.dayRecord(recordDay);
    if (survivalState.sleeping) {
        const sleepHours = Math.max(0, Number(minutes) || 0) / 60;
        const quality = setup.Utils.clamp(Number(survivalState.sleepQuality) || 50, 0, 100);
        record.sleepHours += sleepHours;
        record.sleepQualityTotal += quality * sleepHours;
        record.sleepQualityHours += sleepHours;
    }
    record.hungerEnd = Number(setup.PlayerState.hunger()) || 0;
    record.thirstEnd = Number(setup.PlayerState.thirst()) || 0;
    record.fatigueEnd = Number(setup.PlayerState.fatigue()) || 0;

    if (setup.Survival.hasPlayerTrait("claustrophobic") && !survivalState.sleeping && setup.Survival.isConfinedContext()) {
        const stressGain = Math.max(0, Number(minutes) || 0) / 30;
        setup.PlayerState.adjustStress(stressGain);
    }

    const illness = setup.Survival.currentIllness();
    // During an expedition illness remains a genuine consequence, but its
    // passive fatigue cost is covered by the crew's rest and provisions.
    if (illness && !expeditionNeedsPaused) {
        const illnessHours = Math.max(0, Number(minutes) || 0) / 60;
        setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + illnessHours * (Number(illness.severity) || 0) * 0.015, 0, 100));
    }

    // Alcohol is metabolized in hours, not across two calendar days.
    const intoxicationLoss = (Math.max(0, Number(minutes) || 0) / 10);
    if (intoxicationLoss > 0 && (Number(setup.PlayerState.intoxication()) || 0) > 0) {
        setup.PlayerState.setIntoxication(setup.Utils.clamp((Number(setup.PlayerState.intoxication()) || 0) - intoxicationLoss, 0, 100));
    }

    setup.Survival.recoverDaily();
    setup.Survival.scheduleCriticalCheck();
};

setup.Survival.consumeSafely = function (consumeAction) {
    if (setup.GameTime.terminalState()) return false;
    const state = setup.Survival.ensure();
    const wasSuppressed = state.suppressCritical;
    state.suppressCritical = true;
    state.pendingCollapse = null;
    state.collapseScheduled = false;
    try {
        consumeAction();
        setup.GameTime.advance(15);
    } finally {
        // An expulsion may have set suppressCritical during the clock tick.
        // Never undo that terminal-state protection in the cleanup path.
        state.suppressCritical = Boolean(setup.GameTime.terminalState()) || wasSuppressed;
    }
    if (setup.GameTime.terminalState()) return true;
    state.lastCollapseCheckMinute = -1;
    setup.Survival.scheduleCriticalCheck({ force: true });
    setup.Survival.resolveMedicalDebtDeadline();
    return true;
};

setup.Survival.consumeRation = function () {
    if (setup.GameTime.terminalState()) return false;
    setup.Survival.ensure();
    if ((Number(setup.Economy.supply("foodRations")) || 0) <= 0) return false;
    setup.Economy.changeSupply("foodRations", -(1));
    setup.Survival.consumeSafely(() => {
        setup.Survival.adjustNeed("hunger", -setup.Survival.CONSUMPTION.rationHunger);
        setup.Survival.adjustNeed("thirst", setup.Survival.CONSUMPTION.rationThirst);
    });
    if (setup.GameTime.terminalState()) return true;
    const poisoned = setup.Survival.maybeFoodPoisoning("ration", 3);
    setup.Survival.ensure().lastConsumptionResult = { key: poisoned ? "survival.consume.food.poisoned" : "survival.consume.food.result", tone: poisoned ? "bad" : "good" };
    setup.Survival.refreshUI();
    return true;
};

setup.Survival.consumeRondePortion = function () {
    if (setup.GameTime.terminalState()) return false;
    setup.Survival.ensure();
    if ((Number(setup.Economy.supply("rondePortions")) || 0) <= 0) return false;
    setup.Economy.changeSupply("rondePortions", -(1));
    setup.Survival.consumeSafely(() => {
        setup.Survival.adjustNeed("hunger", -setup.Survival.CONSUMPTION.rondeHunger);
        setup.Survival.adjustNeed("thirst", setup.Survival.CONSUMPTION.rondeThirst);
    });
    if (setup.GameTime.terminalState()) return true;
    const poisoned = setup.Survival.maybeFoodPoisoning("rondePortion", 4);
    setup.Survival.ensure().lastConsumptionResult = { key: poisoned ? "survival.consume.ronde.poisoned" : "survival.consume.ronde.result", tone: poisoned ? "bad" : "good" };
    setup.Survival.refreshUI();
    return true;
};

setup.Survival.drinkFlask = function () {
    if (setup.GameTime.terminalState()) return false;
    setup.Survival.ensure();
    if ((Number(setup.Economy.supply("waterFlasks")) || 0) <= 0) return false;
    setup.Economy.changeSupply("waterFlasks", -(1));
    setup.Survival.consumeSafely(() => setup.Survival.adjustNeed("thirst", -setup.Survival.CONSUMPTION.flaskThirst));
    if (setup.GameTime.terminalState()) return true;
    setup.Survival.ensure().lastConsumptionResult = { key: "survival.consume.water.result", tone: "good" };
    setup.Survival.refreshUI();
    return true;
};

setup.Survival.refreshUI = function () {
    if (typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
        UIBar.update();
    }
};

setup.Survival.renderNeedBar = function (container, need) {
    const value = setup.PlayerState.stat(need);
    const level = setup.Survival.needLevel(value);
    const row = document.createElement("div");
    row.className = `sidebar-need sidebar-need-${need} need-level-${level}`;

    const heading = document.createElement("div");
    heading.className = "sidebar-need-heading";
    const label = document.createElement("span");
    label.className = "sidebar-need-label";
    label.textContent = setup.t(`survival.${need}.label`);
    const state = document.createElement("span");
    state.className = "sidebar-need-state";
    state.textContent = setup.t(setup.Survival.needStateKey(need, value));
    heading.append(label, state);

    const track = document.createElement("div");
    track.className = "sidebar-need-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `${label.textContent}: ${state.textContent}`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(Math.round(value)));
    const fill = document.createElement("span");
    fill.className = "sidebar-need-fill";
    fill.style.width = `${value}%`;
    track.appendChild(fill);

    row.append(heading, track);
    container.appendChild(row);
};

setup.Survival.healthStateKey = function (value) {
    const health = setup.Utils.clamp(Number(value) || 0, 0, 100);
    if (health > 80) return "good";
    if (health > 55) return "weakened";
    if (health > 30) return "poor";
    return "critical";
};

setup.Survival.renderSidebar = function (container) {
    const survivalState = setup.Survival.ensure();
    const expeditionNeedsPaused = Boolean(survivalState.expeditionNeedsPaused);
    const panel = document.createElement("section");
    panel.className = "sidebar-survival-status";
    ["thirst", "hunger", "fatigue", "stress"].forEach(need => setup.Survival.renderNeedBar(panel, need));

    const healthKey = setup.Survival.healthStateKey(setup.PlayerState.health());
    const health = document.createElement("div");
    health.className = `sidebar-health-status health-${healthKey}`;
    const healthLabel = document.createElement("strong");
    healthLabel.textContent = setup.t("survival.health.label");
    const healthValue = document.createElement("span");
    healthValue.textContent = setup.t(`survival.health.state.${healthKey}`);
    health.append(healthLabel, healthValue);
    panel.appendChild(health);

    const illness = setup.Survival.currentIllness();
    if (illness && !expeditionNeedsPaused) {
        const warning = document.createElement("div");
        warning.className = "sidebar-injury-status injury-moderate";
        const label = document.createElement("strong");
        label.textContent = setup.t("survival.illness.sidebarLabel");
        const description = document.createElement("span");
        description.textContent = setup.t("survival.illness.summary", {
            type: setup.t(`survival.illness.type.${illness.type}`)
        });
        warning.append(label, description);
        panel.appendChild(warning);
    }

    const injury = setup.Survival.mostSevereInjury();
    if (injury) {
        const warning = document.createElement("div");
        warning.className = `sidebar-injury-status injury-${setup.Survival.injurySeverityLevel(injury.severity)}`;
        const label = document.createElement("strong");
        label.textContent = setup.t("survival.injury.sidebarLabel");
        const description = document.createElement("span");
        description.textContent = setup.Survival.injuryLabel(injury);
        warning.append(label, description);
        const allInjuries = setup.Survival.activeInjuries()
            .map(wound => `${setup.Survival.injuryLabel(wound)} — ${setup.Survival.injuryPrognosis(wound)}`)
            .join(" · ");
        warning.title = allInjuries;
        panel.appendChild(warning);
    }

    const debt = setup.Survival.medicalDebt();
    if (debt.amount > 0) {
        const warning = document.createElement("div");
        warning.className = "sidebar-injury-status injury-serious";
        const label = document.createElement("strong");
        label.textContent = setup.t("survival.medicalDebt.sidebarLabel");
        const description = document.createElement("span");
        const deadline = setup.Survival.medicalDebtDeadline();
        description.textContent = setup.t("survival.medicalDebt.sidebarValue", {
            debt: debt.amount,
            due: setup.Survival.medicalDebtNextAmount(),
            deadline: deadline && setup.GameUI ? setup.GameUI.formatDateTime(deadline.day, deadline.hour, deadline.minute) : ""
        });
        warning.append(label, description);
        panel.appendChild(warning);
    }

    container.appendChild(panel);
};

setup.WorldTimeHooks.register("survival", minutes => setup.Survival.onTimeStep(minutes), 100);
