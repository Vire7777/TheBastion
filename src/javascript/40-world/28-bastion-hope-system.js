"use strict";

/* =========================================================
   SOUPIR: THE BASTION — COLLECTIVE HOPE
   =========================================================
   Hidden, slow-moving morale for the Bastion as a whole.  It is deliberately
   not a player-facing resource.  Public successes, failures and sustained
   hardship move it by small amounts; RumourSystem then turns that value into
   tone and collective chatter.
 */

setup.BastionHope = setup.BastionHope || {};
setup.BastionHope.VERSION = 1;
setup.BastionHope.MIN = -100;
setup.BastionHope.MAX = 100;
setup.BastionHope.HISTORY_LIMIT = 80;
setup.BastionHope.ECONOMY_SECTORS = Object.freeze(["food", "water", "medicine", "materials", "tools", "social"]);
setup.BastionHope.ECONOMY_LEVEL = Object.freeze({ calm: 0, pressure: -1, severe: -2, crisis: -3 });
setup.BastionHope.BURNER_LEVEL = Object.freeze({ stable: 0, uneasy: -1, strained: -2, hostile: -4, critical: -7 });

setup.BastionHope.day = function () {
    return Math.max(1, Number(setup.WorldState && setup.WorldState.currentDay ? setup.WorldState.currentDay() : 1) || 1);
};

setup.BastionHope.current = function () {
    if (!setup.ContextEvents || typeof setup.ContextEvents.fact !== "function") return 0;
    return setup.Utils.clamp(Number(setup.ContextEvents.fact("bastionHope", 0)) || 0, setup.BastionHope.MIN, setup.BastionHope.MAX);
};

setup.BastionHope.history = function () {
    if (!setup.ContextEvents || typeof setup.ContextEvents.fact !== "function") return [];
    const value = setup.ContextEvents.fact("bastionHopeHistory", []);
    return Array.isArray(value) ? value : [];
};

setup.BastionHope.ensureMeta = function () {
    const raw = setup.ContextEvents.fact("bastionHopeSystem", {});
    const state = raw && typeof raw === "object" ? raw : {};
    state.applied = state.applied && typeof state.applied === "object" ? state.applied : {};
    state.economy = state.economy && typeof state.economy === "object" ? state.economy : {};
    state.burners = state.burners && typeof state.burners === "object" ? state.burners : {};
    setup.ContextEvents.setFact("bastionHopeSystem", state);
    return state;
};

setup.BastionHope.change = function (delta, reason, metadata) {
    const amount = setup.Utils.clamp(Math.round(Number(delta) || 0), -12, 12);
    if (!amount) return setup.BastionHope.current();
    const before = setup.BastionHope.current();
    const next = setup.Utils.clamp(before + amount, setup.BastionHope.MIN, setup.BastionHope.MAX);
    if (next === before) return next;
    setup.ContextEvents.setFact("bastionHope", next);
    const history = setup.BastionHope.history().slice(-(setup.BastionHope.HISTORY_LIMIT - 1));
    history.push({
        day: setup.BastionHope.day(),
        delta: next - before,
        value: next,
        reason: String(reason || "world"),
        metadata: metadata && typeof metadata === "object" ? Object.assign({}, metadata) : null
    });
    setup.ContextEvents.setFact("bastionHopeHistory", history);
    return next;
};

setup.BastionHope.applyOnce = function (id, delta, reason, metadata) {
    const key = String(id || "").trim();
    if (!key) return setup.BastionHope.current();
    const state = setup.BastionHope.ensureMeta();
    if (state.applied[key]) return setup.BastionHope.current();
    state.applied[key] = setup.BastionHope.day();
    setup.ContextEvents.setFact("bastionHopeSystem", state);
    return setup.BastionHope.change(delta, reason, metadata);
};

setup.BastionHope.economyBand = function (daily) {
    const source = daily && daily.sectors ? daily.sectors : {};
    const weight = sector => ["food", "water", "medicine"].includes(sector) ? 2 : 1;
    let hardship = 0;
    setup.BastionHope.ECONOMY_SECTORS.forEach(sector => {
        const severity = String(source[sector] || "normal");
        if (severity === "crisis") hardship += 2 * weight(sector);
        else if (severity === "shortage") hardship += weight(sector);
    });
    return hardship >= 8 ? "crisis" : hardship >= 5 ? "severe" : hardship >= 2 ? "pressure" : "calm";
};

setup.BastionHope.syncEconomy = function () {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.daily !== "function") return null;
    const day = setup.BastionHope.day();
    const daily = setup.EconomicPressure.daily();
    const band = setup.BastionHope.economyBand(daily);
    const state = setup.BastionHope.ensureMeta();
    const econ = state.economy;
    if (!econ.acceptedBand) {
        econ.acceptedBand = band;
        econ.candidateBand = band;
        econ.candidateDays = 1;
        econ.lastDay = day;
        setup.ContextEvents.setFact("bastionHopeSystem", state);
        return band;
    }
    if (Number(econ.lastDay) === day) return econ.acceptedBand;
    econ.lastDay = day;
    if (econ.candidateBand === band) econ.candidateDays = Math.max(1, Number(econ.candidateDays) || 0) + 1;
    else {
        econ.candidateBand = band;
        econ.candidateDays = 1;
    }
    /* A one-day spike is gossip; two consecutive days become collective mood. */
    if (Number(econ.candidateDays) >= 2 && econ.acceptedBand !== band) {
        const before = econ.acceptedBand;
        const delta = (setup.BastionHope.ECONOMY_LEVEL[band] || 0) - (setup.BastionHope.ECONOMY_LEVEL[before] || 0);
        econ.acceptedBand = band;
        setup.BastionHope.change(delta, `economy:${before}->${band}`, { band, previousBand: before });
    }
    setup.ContextEvents.setFact("bastionHopeSystem", state);
    return econ.acceptedBand;
};

setup.BastionHope.burnerBand = function (tension) {
    const value = setup.Utils.clamp(Number(tension) || 0, 0, 100);
    return value >= 90 ? "critical" : value >= 75 ? "hostile" : value >= 60 ? "strained" : value >= 45 ? "uneasy" : "stable";
};

setup.BastionHope.recordBurnerTension = function (before, after, cause) {
    const previous = setup.BastionHope.burnerBand(before);
    const next = setup.BastionHope.burnerBand(after);
    if (previous === next) return setup.BastionHope.current();
    const delta = (setup.BastionHope.BURNER_LEVEL[next] || 0) - (setup.BastionHope.BURNER_LEVEL[previous] || 0);
    return setup.BastionHope.change(delta, `burners:tension:${previous}->${next}`, { before: Number(before) || 0, after: Number(after) || 0, cause: String(cause || "unknown") });
};

setup.BastionHope.recordBurnerAttackScheduled = function (absoluteMinute, cause) {
    const marker = Math.max(0, Math.floor(Number(absoluteMinute) || 0));
    if (!marker) return setup.BastionHope.current();
    return setup.BastionHope.applyOnce(`burnerAttack:${marker}`, -4, "burners:attackScheduled", { absoluteMinute: marker, cause: String(cause || "tension") });
};

setup.BastionHope.recordBurnerEconomicEvent = function (event) {
    if (!event || !event.id) return setup.BastionHope.current();
    const severity = Math.max(1, Number(event.severity) || 1);
    if (event.kind === "tribute") {
        const delta = severity >= 4 ? -2 : -1;
        return setup.BastionHope.applyOnce(`burnerEvent:${event.id}`, delta, "burners:tribute", { severity });
    }
    if (["tributeGift", "distribution"].includes(event.kind)) {
        const delta = severity >= 3 ? 2 : 1;
        return setup.BastionHope.applyOnce(`burnerEvent:${event.id}`, delta, `burners:${event.kind}`, { severity });
    }
    return setup.BastionHope.current();
};

setup.BastionHope.recordExpedition = function (report, entry) {
    if (!report || !report.id || !report.outcome) return setup.BastionHope.current();
    const definition = entry && setup.ExpeditionYard && typeof setup.ExpeditionYard.entryDefinition === "function" ? (setup.ExpeditionYard.entryDefinition(entry) || {}) : {};
    const risk = String(definition.risk || (entry && entry.risk) || "medium");
    const serious = ["high", "extreme", "lethal"].includes(risk);
    const outcome = String(report.outcome);
    let delta = 0;
    if (outcome === "exceptional") delta = serious ? 2 : 1;
    else if (outcome === "success") delta = serious ? 1 : 0;
    else if (outcome === "failure") delta = serious ? -1 : 0;
    else if (outcome === "disaster") delta = serious ? -3 : -2;
    if (!delta) return setup.BastionHope.current();
    return setup.BastionHope.applyOnce(`expedition:${report.id}`, delta, `expedition:${outcome}`, { risk, playerParticipated: Boolean(report.playerParticipated) });
};

setup.WorldTimeHooks.register("bastionHope", () => {
    setup.BastionHope.syncEconomy();
}, 20);
