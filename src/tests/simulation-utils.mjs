export function validateSimulationResult(result) {
    if (!result || typeof result !== "object") throw new Error("Simulation result must be an object.");
    if (!Number.isFinite(Number(result.days)) || Number(result.days) < 1) throw new Error("Simulation days must be positive.");
    if (!["easy", "medium", "hard", "impossible"].includes(result.difficulty)) throw new Error(`Invalid simulation difficulty: ${result.difficulty}`);
    if (!["newcomer", "established"].includes(result.profile)) throw new Error(`Invalid simulation profile: ${result.profile}`);
    if (!result.end || typeof result.end !== "object") throw new Error("Simulation must expose an end-state snapshot.");

    if (result.profile === "newcomer") {
        const character = result.startingCharacter;
        if (!character || typeof character !== "object") throw new Error("Newcomer simulation must expose its generated starting character.");
        if (!Number.isFinite(Number(character.age)) || Number(character.age) < 18 || Number(character.age) > 64) throw new Error(`Generated newcomer age is invalid: ${character.age}`);
        if (!String(character.sex || "")) throw new Error("Generated newcomer must have a sex.");
        if (!String(character.occupation || "")) throw new Error("Generated newcomer must have a former occupation.");
        if (!String(character.background || "")) throw new Error("Generated newcomer must have a background.");
        if (!character.creationComplete) throw new Error("Generated newcomer must be a completed legal character.");
        if (Number(character.skillPointsRemaining) !== 0) throw new Error(`Generated newcomer must allocate every starting skill point: ${character.skillPointsRemaining}`);
        if (!Number.isFinite(Number(character.traitPointsRemaining)) || Number(character.traitPointsRemaining) < 0) throw new Error(`Generated newcomer trait budget is invalid: ${character.traitPointsRemaining}`);
        const levels = Object.values(character.skillLevels || {}).map(Number);
        if (!levels.some(level => Number.isFinite(level) && level > 0)) throw new Error("Generated newcomer must start with at least one trained skill.");
    }

    const nonNegative = [
        ["startingTokens", result.startingTokens],
        ["shifts", result.shifts],
        ["promotions", result.promotions],
        ["trainingSessions", result.trainingSessions],
        ["readingHours", result.readingHours],
        ["socialActions", result.socialActions],
        ["collapses", result.collapses],
        ["deaths", result.deaths],
        ["end.day", result.end.day],
        ["end.tokens", result.end.tokens],
        ["end.supplies.foodRations", result.end.supplies?.foodRations],
        ["end.supplies.waterFlasks", result.end.supplies?.waterFlasks],
        ["end.injuries", result.end.injuries],
        ["end.career.grade", result.end.career?.grade],
        ["end.career.shifts", result.end.career?.shifts],
        ["end.ownedBooks", result.end.ownedBooks],
        ["end.expeditions.scheduled", result.end.expeditions?.scheduled ?? 0],
        ["end.expeditions.active", result.end.expeditions?.active ?? 0],
        ["end.expeditions.reports", result.end.expeditions?.reports ?? 0],
        ["end.expeditions.invalidCrewAssignments", result.end.expeditions?.invalidCrewAssignments ?? 0]
    ];
    for (const [label, value] of nonNegative) {
        if (!Number.isFinite(Number(value)) || Number(value) < 0) throw new Error(`${label} must be a finite non-negative number.`);
    }

    for (const need of ["health", "hunger", "thirst", "fatigue", "stress"]) {
        const value = Number(result.end.needs?.[need]);
        if (!Number.isFinite(value) || value < 0 || value > 100) throw new Error(`Need ${need} is outside 0..100: ${value}`);
    }

    for (const [skillId, level] of Object.entries(result.end.skillLevels || {})) {
        const value = Number(level);
        if (!Number.isFinite(value) || value < 0 || value > 5) throw new Error(`Skill level ${skillId} is outside 0..5: ${value}`);
    }
    for (const [skillId, xp] of Object.entries(result.end.skillXp || {})) {
        const value = Number(xp);
        if (!Number.isFinite(value) || value < 0) throw new Error(`Skill XP ${skillId} is invalid: ${value}`);
    }

    if (Number(result.end.expeditions?.invalidCrewAssignments || 0) !== 0) throw new Error("Expedition simulation produced invalid persistent crew assignments.");
    if (Number(result.deaths) > 1) throw new Error("A single simulated character cannot die more than once.");
    if (Number(result.end.career.shifts) < Number(result.shifts)) throw new Error("Career shift persistence lost completed shifts.");
    return true;
}

export function summarizeSimulationResults(results) {
    const summary = {};
    for (const result of results || []) {
        validateSimulationResult(result);
        const key = `${result.days}:${result.difficulty}:${result.profile}`;
        summary[key] ||= {
            runs: 0,
            deaths: 0,
            deathRate: 0,
            meanTokens: 0,
            meanShifts: 0,
            meanTraining: 0,
            meanReadingHours: 0,
            meanGrade: 0,
            meanHealth: 0
        };
        const row = summary[key];
        row.runs += 1;
        row.deaths += Number(result.deaths) || 0;
        row.meanTokens += Number(result.end.tokens) || 0;
        row.meanShifts += Number(result.shifts) || 0;
        row.meanTraining += Number(result.trainingSessions) || 0;
        row.meanReadingHours += Number(result.readingHours) || 0;
        row.meanGrade += Number(result.end.career.grade) || 0;
        row.meanHealth += Number(result.end.needs.health) || 0;
    }
    for (const row of Object.values(summary)) {
        row.deathRate = row.runs > 0 ? Math.round((row.deaths / row.runs) * 10000) / 10000 : 0;
        for (const key of ["meanTokens", "meanShifts", "meanTraining", "meanReadingHours", "meanGrade", "meanHealth"]) {
            row[key] = Math.round((row[key] / row.runs) * 100) / 100;
        }
    }
    return summary;
}

export function validateSimulationMortality(results, options = {}) {
    const maximum = Number(options.maxDeathRate);
    if (!Number.isFinite(maximum) || maximum < 0 || maximum > 1) {
        throw new Error(`maxDeathRate must be between 0 and 1: ${options.maxDeathRate}`);
    }
    const summary = summarizeSimulationResults(results);
    for (const [cohort, row] of Object.entries(summary)) {
        if (row.deathRate > maximum) {
            throw new Error(`Simulation cohort ${cohort} death rate ${row.deathRate} exceeds maximum ${maximum}.`);
        }
    }
    return true;
}
