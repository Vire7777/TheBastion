"use strict";

/*
 * SOUPIR: The Bastion — transversal skill learning.
 *
 * Skills still use the 0..5 scale shown to the player.  This module adds a
 * persistent XP layer below that scale, so practice can change a character
 * after creation without introducing a general character level.
 */
setup.Learning = setup.Learning || {};

setup.Learning.XP_THRESHOLDS = [24, 60, 140, 320, 760];
setup.Learning.SOURCE_MULTIPLIERS = {
    work:     [1.00, 1.00, 1.00, 1.00, 1.00],
    training: [1.00, 1.00, 1.00, 1.00, 1.00],
    book:     [1.30, 1.10, 0.70, 0.25, 0.04],
    mentor:   [1.20, 1.15, 1.00, 0.85, 0.60],
    event:    [1.00, 1.00, 1.00, 0.75, 0.40],
    dialogue: [1.00, 0.90, 0.65, 0.25, 0.08]
};

setup.Learning.TRAINING_SKILLS = ["strength", "endurance", "agility", "combat", "stealth"];
// Professional drills coexist with the existing book series.
setup.Learning.GUARD_DRILLS = ["composure", "survival"];
setup.Learning.availableTrainingSkills = function () {
    return setup.Careers && setup.Careers.hasPerk("trainingFree")
        ? [...setup.Learning.TRAINING_SKILLS, ...setup.Learning.GUARD_DRILLS]
        : setup.Learning.TRAINING_SKILLS.slice();
};
setup.Learning.TRAINING_MINUTES = 90;
setup.Learning.TRAINING_FEE = 4;
setup.Learning.TRAINING_DAILY_LIMIT = 3;
/* Balance v0.3.93: a steady worker reaches the top of a trade in about 50
 * days; practice at work now counts a little more (was 1..5). */
setup.Learning.WORK_XP_MIN = 2;
setup.Learning.WORK_XP_MAX = 6;

/* Balance v0.3.93: doubled. Ten hours of reading for 50 XP was worth less
 * than a week of work and made study pointless past level 2. */
setup.Learning.BOOK_LEVEL_XP = Object.freeze({ 1: 20, 2: 40, 3: 60, 4: 80, 5: 100 });
setup.Learning.BOOK_LEVEL_MINUTES = Object.freeze({ 1: 120, 2: 240, 3: 360, 4: 480, 5: 600 });
setup.Learning.BOOK_READING_SESSIONS = Object.freeze([60, 120, 300]);
setup.Learning.LIBRARY_STOCK_SIZE = 34;
setup.Learning.LIBRARY_EXTRA_SERIES = 7;
setup.Learning.LIBRARY_STOCK_VERSION = 2;

/* The Council owns five levels of manuals for every non-training skill.
 * A playthrough exposes one random level for each of those 27 skills, then
 * gives seven distinct skills one additional volume at another level. Career
 * perks may temporarily open restricted shelves; buying a copy makes that
 * volume permanently accessible. */
setup.Learning.BOOK_SERIES = {
    survival:       { skill: "survival", titleKey: "survival", descriptionKey: "survival" },
    navigation:     { skill: "navigation", titleKey: "navigation", descriptionKey: "navigation" },
    scavenging:     { skill: "scavenging", titleKey: "scavenging", descriptionKey: "scavenging" },
    fireHandling:   { skill: "fireHandling", titleKey: "fireHandling", descriptionKey: "fireHandling" },
    cooking:        { skill: "cooking", titleKey: "cooking", descriptionKey: "cooking" },
    preservation:   { skill: "preservation", titleKey: "preservation", descriptionKey: "preservation" },
    medicine:       { skill: "medicine", titleKey: "medicine", descriptionKey: "medicine" },
    mycology:       { skill: "mycology", titleKey: "mycology", descriptionKey: "mycology" },
    hunter:         { skill: "trapping", titleKey: "hunter", descriptionKey: "hunter" },
    forge:          { skill: "metalworking", titleKey: "forge", descriptionKey: "forge" },
    crafting:       { skill: "crafting", titleKey: "crafting", descriptionKey: "crafting" },
    mechanics:       { skill: "mechanics", titleKey: "mechanics", descriptionKey: "mechanics" },
    learning:       { skill: "learning", titleKey: "learning", descriptionKey: "learning" },
    reasoning:      { skill: "reasoning", titleKey: "reasoning", descriptionKey: "reasoning" },
    observation:    { skill: "observation", titleKey: "observation", descriptionKey: "observation" },
    instinct:       { skill: "instinct", titleKey: "instinct", descriptionKey: "instinct" },
    persuasion:     { skill: "persuasion", titleKey: "persuasion", descriptionKey: "persuasion" },
    empathy:        { skill: "empathy", titleKey: "empathy", descriptionKey: "empathy" },
    intimidation:   { skill: "intimidation", titleKey: "intimidation", descriptionKey: "intimidation" },
    deception:      { skill: "deception", titleKey: "deception", descriptionKey: "deception" },
    willpower:      { skill: "willpower", titleKey: "willpower", descriptionKey: "willpower" },
    composure:      { skill: "composure", titleKey: "composure", descriptionKey: "composure" },
    rhetoric:       { skill: "oratory", titleKey: "rhetoric", descriptionKey: "rhetoric" },
    streetwise:     { skill: "streetwise", titleKey: "streetwise", descriptionKey: "streetwise" },
    appraisal:      { skill: "appraisal", titleKey: "appraisal", descriptionKey: "appraisal" },
    commerce:       { skill: "commerce", titleKey: "commerce", descriptionKey: "commerce" },
    pharmacology:   { skill: "pharmacology", titleKey: "pharmacology", descriptionKey: "pharmacology" }
};

setup.Learning.BOOK_KNOWLEDGE = {
    mycology: {
        1: ["mortBlanche", "bourdonCalm"],
        2: ["rondesUse", "rondePressure"],
        3: ["crocheuses", "cutBreath"],
        4: ["fireEcology", "freshMaterial"],
        5: ["pressFractions", "cutterSafety"]
    },
    medicine: { 1: ["firstAid"] },
    preservation: { 2: ["foodPreservation"] },
    navigation: { 3: ["exteriorRoutes"] },
    appraisal: { 2: ["tradeLedger"] },
    cooking: { 2: ["rationKitchen"] }
};

setup.Learning.PERK_BOOKS = {
    marketLedger: ["appraisal2"],
    routeMaps: ["navigation2", "navigation3"],
    workshopManuals: ["forge2", "crafting2", "mechanics2"],
    insectManuals: ["hunter2"],
    myceliumNotes: ["mycology2"],
    pressNotes: ["mycology3"],
    kitchenTexts: ["cooking2"],
    storesTexts: ["preservation2"],
    warehouseSalvage: ["observation2", "appraisal2"],
    warehouseRecords: ["appraisal3"],
    medicalTexts: ["medicine2", "pharmacology2"]
};

setup.Learning.buildBookCatalog = function () {
    const catalog = {};
    Object.entries(setup.Learning.BOOK_SERIES).forEach(([seriesId, series]) => {
        for (let level = 1; level <= 5; level += 1) {
            const id = `${seriesId}${level}`;
            catalog[id] = {
                id,
                seriesId,
                skill: series.skill,
                titleKey: series.titleKey,
                descriptionKey: series.descriptionKey,
                level,
                xpTotal: setup.Learning.BOOK_LEVEL_XP[level],
                totalMinutes: setup.Learning.BOOK_LEVEL_MINUTES[level],
                price: 2 + (level * 3),
                knowledge: ((setup.Learning.BOOK_KNOWLEDGE[seriesId] || {})[level] || []).slice()
            };
        }
    });
    return catalog;
};

setup.Learning.BOOKS = setup.Learning.buildBookCatalog();

setup.Learning.initializeLibraryStock = function () {
    const character = setup.CharacterCreation.ensureCharacter();
    character.learning = character.learning && typeof character.learning === "object" ? character.learning : {};
    const state = character.learning;
    if (Number(state.libraryStockVersion) === setup.Learning.LIBRARY_STOCK_VERSION
        && Array.isArray(state.libraryStock) && state.libraryStock.length) {
        state.libraryStock = state.libraryStock.filter(id => setup.Learning.BOOKS[id]);
        if (state.libraryStock.length) return state.libraryStock;
    }

    /* Every non-training skill is represented once.  The level of that first
     * volume is random (1..5).  Seven distinct skills then receive a second
     * volume, also random but necessarily at another level.  Thus a run has
     * exactly 30 books: 23 guaranteed skill families + 7 extra levels. */
    const seriesIds = Object.keys(setup.Learning.BOOK_SERIES);
    const selected = [];
    const primaryLevels = {};

    seriesIds.forEach(seriesId => {
        const level = setup.RNG.int(1, 5, `council-library-primary-level-${seriesId}`);
        primaryLevels[seriesId] = level;
        selected.push(`${seriesId}${level}`);
    });

    const extraSeries = setup.RNG.shuffle(seriesIds, "council-library-extra-series")
        .slice(0, setup.Learning.LIBRARY_EXTRA_SERIES);
    extraSeries.forEach(seriesId => {
        const alternateLevels = setup.RNG.shuffle(
            [1, 2, 3, 4, 5].filter(level => level !== primaryLevels[seriesId]),
            `council-library-extra-level-${seriesId}`
        );
        selected.push(`${seriesId}${alternateLevels[0]}`);
    });

    state.libraryStock = selected;
    state.libraryStockVersion = setup.Learning.LIBRARY_STOCK_VERSION;
    return state.libraryStock;
};

setup.Learning.ensure = function () {
    const character = setup.CharacterCreation.ensureCharacter();
    character.skillAdvances = character.skillAdvances && typeof character.skillAdvances === "object"
        ? character.skillAdvances : {};
    character.skillExperience = character.skillExperience && typeof character.skillExperience === "object"
        ? character.skillExperience : {};
    character.learning = character.learning && typeof character.learning === "object"
        ? character.learning : {};
    const state = character.learning;
    state.books = state.books && typeof state.books === "object" ? state.books : {};
    state.books.owned = state.books.owned && typeof state.books.owned === "object" ? state.books.owned : {};
    state.books.borrowed = state.books.borrowed && typeof state.books.borrowed === "object" ? state.books.borrowed : {};
    state.books.progress = state.books.progress && typeof state.books.progress === "object" ? state.books.progress : {};
    const currentDay = Math.max(1, Number(setup.WorldState && setup.WorldState.currentDay ? setup.WorldState.currentDay() : 1) || 1);
    Object.keys(state.books.borrowed).forEach(id => {
        const loan = state.books.borrowed[id];
        if (!loan || Number(loan.dueDay) <= currentDay || !setup.Learning.BOOKS[id]) {
            delete state.books.borrowed[id];
            if (setup.CouncilHouse && typeof setup.CouncilHouse.inspectorCareer === "function") {
                const career = setup.CouncilHouse.inspectorCareer();
                if (career && career.borrowedBookId === id) career.borrowedBookId = null;
            }
        }
    });
    setup.Learning.initializeLibraryStock();
    state.knowledge = state.knowledge && typeof state.knowledge === "object" ? state.knowledge : {};
    state.daily = state.daily && typeof state.daily === "object" ? state.daily : {};
    const day = currentDay;
    if (Number(state.daily.day) !== day) {
        state.daily = { day, trainingSessions: 0, mentors: {} };
    }
    state.daily.trainingSessions = Math.max(0, Number(state.daily.trainingSessions) || 0);
    state.daily.mentors = state.daily.mentors && typeof state.daily.mentors === "object" ? state.daily.mentors : {};
    state.lastResult = state.lastResult || null;
    return state;
};

setup.Learning.skillExists = function (skillId) {
    return setup.CharacterCreation.data.skills.some(skill => skill.id === skillId);
};

setup.Learning.skillName = function (skillId) {
    const skill = setup.CharacterCreation.data.skills.find(entry => entry.id === skillId);
    return skill ? setup.CharacterCreation.skillText(skill, "name") : String(skillId || "");
};

setup.Learning.thresholdForLevel = function (level) {
    const safe = Math.max(0, Math.min(4, Math.floor(Number(level) || 0)));
    return setup.Learning.XP_THRESHOLDS[safe];
};

setup.Learning.sourceMultiplier = function (source, level) {
    const table = setup.Learning.SOURCE_MULTIPLIERS[String(source || "event")] || setup.Learning.SOURCE_MULTIPLIERS.event;
    return Number(table[Math.max(0, Math.min(4, Math.floor(Number(level) || 0)))]) || 0;
};

setup.Learning.experience = function (skillId) {
    setup.Learning.ensure();
    return Math.max(0, Number(setup.CharacterCreation.ensureCharacter().skillExperience[skillId]) || 0);
};

setup.Learning.grantXp = function (skillId, rawXp, options) {
    const settings = options || {};
    const character = setup.CharacterCreation.ensureCharacter();
    setup.Learning.ensure();
    if (!setup.Learning.skillExists(skillId)) return null;

    const startingLevel = setup.CharacterCreation.skillValue(skillId);
    const cap = setup.CharacterCreation.skillCap(skillId);
    if (startingLevel >= cap || startingLevel >= 5) {
        character.skillExperience[skillId] = 0;
        return { skillId, rawXp: Number(rawXp) || 0, gainedXp: 0, levelUps: [], capped: true };
    }

    const source = String(settings.source || "event");
    const multiplier = settings.ignoreTaper ? 1 : setup.Learning.sourceMultiplier(source, startingLevel);
    const traitMultiplier = setup.TraitEffects && typeof setup.TraitEffects.learningMultiplier === "function"
        ? setup.TraitEffects.learningMultiplier(skillId)
        : 1;
    let gained = Math.max(0, Number(rawXp) || 0) * multiplier * traitMultiplier;
    if (settings.ratio !== undefined) gained *= setup.Utils.clamp(Number(settings.ratio) || 0, 0, 1);
    gained = Math.round(gained * 100) / 100;
    if (gained <= 0) return { skillId, rawXp: Number(rawXp) || 0, gainedXp: 0, levelUps: [], capped: false };

    character.skillExperience[skillId] = setup.Learning.experience(skillId) + gained;
    const levelUps = [];
    let safety = 0;
    while (setup.CharacterCreation.skillValue(skillId) < setup.CharacterCreation.skillCap(skillId) && safety < 5) {
        const level = setup.CharacterCreation.skillValue(skillId);
        if (level >= 5) break;
        const threshold = setup.Learning.thresholdForLevel(level);
        if (setup.Learning.experience(skillId) + 1e-9 < threshold) break;
        character.skillExperience[skillId] = Math.max(0, setup.Learning.experience(skillId) - threshold);
        character.skillAdvances[skillId] = Math.max(0, Number(character.skillAdvances[skillId]) || 0) + 1;
        const newLevel = setup.CharacterCreation.skillValue(skillId);
        levelUps.push({ level: newLevel, name: setup.CharacterCreation.skillLevelName(newLevel) });
        safety += 1;
    }
    if (setup.CharacterCreation.skillValue(skillId) >= setup.CharacterCreation.skillCap(skillId)) {
        character.skillExperience[skillId] = 0;
    }
    return { skillId, rawXp: Number(rawXp) || 0, gainedXp: gained, levelUps, capped: false };
};

setup.Learning.grantSkillSet = function (skills, source, options) {
    const settings = options || {};
    const ids = [...new Set((Array.isArray(skills) ? skills : []).filter(id => setup.Learning.skillExists(id)))];
    const primaryXp = Number(settings.primaryXp ?? (source === "work" ? 2 : 8));
    const secondaryXp = Number(settings.secondaryXp ?? (source === "work" ? 1 : Math.max(1, primaryXp * 0.55)));
    const entries = ids.map((skillId, index) => setup.Learning.grantXp(skillId, index === 0 ? primaryXp : secondaryXp, {
        source,
        ratio: settings.ratio
    })).filter(entry => entry && (entry.gainedXp > 0 || entry.levelUps.length));
    return { source, entries };
};

setup.Learning.grantWork = function (skills, options) {
    const settings = options || {};
    const ids = [...new Set((Array.isArray(skills) ? skills : []).filter(id => setup.Learning.skillExists(id)))];
    const minimum = Math.max(1, Math.floor(Number(settings.minimumXp ?? setup.Learning.WORK_XP_MIN) || setup.Learning.WORK_XP_MIN));
    const maximum = Math.max(minimum, Math.min(8, Math.floor(Number(settings.maximumXp ?? setup.Learning.WORK_XP_MAX) || setup.Learning.WORK_XP_MAX)));
    const entries = ids.map(skillId => {
        /* Each skill involved in the service receives its own saved RNG roll.
         * The daily practice award is deliberately small (2..6 XP) and is not
         * reduced at higher skill levels: the much larger XP thresholds already
         * make advanced progression slower on their own. */
        const rawXp = setup.RNG.int(minimum, maximum, `learning-work-xp-${skillId}`);
        return setup.Learning.grantXp(skillId, rawXp, {
            source: "work",
            ratio: settings.ratio
        });
    }).filter(entry => entry && (entry.gainedXp > 0 || entry.levelUps.length));
    return { source: "work", entries };
};

setup.Learning.reportText = function () {
    /* Skill progression is deliberately opaque to the player. Actions, work,
     * books and mentors still grant XP and levels, but result messages never
     * disclose which skills changed or by how much. Current skill levels remain
     * observable through the normal character interface. */
    return "";
};

setup.Learning.decorateResult = function () {
    return false;
};

setup.Learning.hasKnowledge = function (id) {
    return Boolean(setup.Learning.ensure().knowledge[String(id || "")]);
};

setup.Learning.grantKnowledge = function (ids) {
    const state = setup.Learning.ensure();
    (Array.isArray(ids) ? ids : [ids]).filter(Boolean).forEach(id => { state.knowledge[id] = true; });
    return state.knowledge;
};

/* Rotating shelves (v0.3.93): the library used to hold the same 30 volumes
 * for the whole run, so a skill whose one or two volumes were read could only
 * grow through work. Every two days one volume leaves the shelves and another
 * one the library lacked arrives. Books already bought stay with the player;
 * a volume currently borrowed is never the one that leaves. */
setup.Learning.LIBRARY_ROTATION_DAYS = 2;

setup.Learning.rotateLibraryStock = function () {
    const character = setup.CharacterCreation.ensureCharacter();
    const state = character.learning;
    if (!state || !Array.isArray(state.libraryStock)) return [];
    const day = Number(setup.WorldState && typeof setup.WorldState.currentDay === "function" ? setup.WorldState.currentDay() : 1) || 1;
    const period = Math.max(0, Math.floor((day - 1) / setup.Learning.LIBRARY_ROTATION_DAYS));
    state.libraryRotation = Math.max(0, Math.floor(Number(state.libraryRotation) || 0));
    const borrowed = state.books && state.books.borrowed ? state.books.borrowed : {};
    const changes = [];
    while (state.libraryRotation < period) {
        state.libraryRotation += 1;
        const channel = `council-library-rotation-${state.libraryRotation}`;
        const leaving = setup.RNG.pick(state.libraryStock.filter(id => !borrowed[id]).sort(), `${channel}-out`);
        const absent = Object.keys(setup.Learning.BOOKS).filter(id => !state.libraryStock.includes(id)).sort();
        const arriving = setup.RNG.pick(absent, `${channel}-in`);
        if (leaving) state.libraryStock = state.libraryStock.filter(id => id !== leaving);
        if (arriving) state.libraryStock.push(arriving);
        changes.push({ leaving: leaving || null, arriving: arriving || null });
    }
    return changes;
};

setup.Learning.libraryStock = function () {
    const stock = setup.Learning.initializeLibraryStock();
    setup.Learning.rotateLibraryStock();
    return (setup.CharacterCreation.ensureCharacter().learning.libraryStock || stock).slice();
};

setup.Learning.perkBookIds = function () {
    if (!setup.Careers || typeof setup.Careers.hasPerk !== "function") return [];
    const ids = [];
    Object.entries(setup.Learning.PERK_BOOKS).forEach(([perk, books]) => {
        if (setup.Careers.hasPerk(perk)) ids.push(...books);
    });
    return [...new Set(ids)].filter(id => setup.Learning.BOOKS[id]);
};

setup.Learning.archiveBookIds = function () {
    if (!setup.CouncilHouse || typeof setup.CouncilHouse.archiveAccessLevel !== "function") return [];
    const level = Number(setup.CouncilHouse.archiveAccessLevel()) || 0;
    if (level >= 3) return ["mycology5", "medicine4", "pharmacology4", "navigation5"];
    if (level >= 2) return ["mycology4", "medicine3", "navigation4"];
    return [];
};

setup.Learning.availableBookIds = function () {
    return [...new Set([
        ...setup.Learning.libraryStock(),
        ...setup.Learning.perkBookIds(),
        ...setup.Learning.archiveBookIds()
    ])].filter(id => setup.Learning.BOOKS[id]);
};

setup.Learning.ownedBookIds = function () {
    const state = setup.Learning.ensure();
    return [...new Set(Object.keys(state.books.owned).filter(id => state.books.owned[id])
        .concat(Object.keys(state.books.borrowed).filter(id => state.books.borrowed[id])))]
        .filter(id => setup.Learning.BOOKS[id])
        .sort((leftId, rightId) => {
            const left = setup.Learning.BOOKS[leftId];
            const right = setup.Learning.BOOKS[rightId];
            const skillCompare = setup.Learning.skillName(left.skill).localeCompare(setup.Learning.skillName(right.skill));
            return skillCompare || left.level - right.level;
        });
};

setup.Learning.ownsBook = function (bookId) {
    const state = setup.Learning.ensure();
    const id = String(bookId || "");
    return Boolean(setup.Learning.BOOKS[id] && (state.books.owned[id] || state.books.borrowed[id]));
};

setup.Learning.bookProgress = function (bookId) {
    const id = String(bookId || "");
    const book = setup.Learning.BOOKS[id];
    const state = setup.Learning.ensure();
    if (!book) return null;
    const stored = state.books.progress[id] && typeof state.books.progress[id] === "object"
        ? state.books.progress[id] : {};
    stored.minutesRead = setup.Utils.clamp(Number(stored.minutesRead) || 0, 0, book.totalMinutes);
    stored.xpAwarded = setup.Utils.clamp(Number(stored.xpAwarded) || 0, 0, book.xpTotal);
    stored.complete = stored.minutesRead >= book.totalMinutes;
    state.books.progress[id] = stored;
    return stored;
};

setup.Learning.bookName = function (book) {
    if (!book) return "";
    return setup.t(`learning.book.series.${book.titleKey}.name`, {
        level: book.level
    });
};

setup.Learning.bookDescription = function (book) {
    if (!book) return "";
    return setup.t(`learning.book.series.${book.descriptionKey}.description`, {
        level: book.level
    });
};

setup.Learning.bookProgressText = function (bookId) {
    const book = setup.Learning.BOOKS[bookId];
    const progress = setup.Learning.bookProgress(bookId);
    if (!book || !progress) return "";
    return setup.t("learning.library.bookProgress", {
        read: Math.round(progress.minutesRead / 60 * 10) / 10,
        total: Math.round(book.totalMinutes / 60 * 10) / 10
    });
};

setup.Learning.bookReadingOptions = function (bookId) {
    const book = setup.Learning.BOOKS[String(bookId || "")];
    const progress = setup.Learning.bookProgress(bookId);
    if (!book || !progress || progress.complete) return [];
    const remaining = Math.max(0, Math.round(book.totalMinutes - progress.minutesRead));
    if (remaining <= 0) return [];
    const standard = setup.Learning.BOOK_READING_SESSIONS.filter(minutes => minutes <= remaining);
    if (standard.length) return standard;
    /* Interrupted reading may leave less than one hour.  Offer the exact
     * remainder so a damaged session can never make a book impossible to finish. */
    return [remaining];
};

setup.Learning.setResult = function (key, values, tone, report) {
    const state = setup.Learning.ensure();
    state.lastResult = setup.EventLedger.prepareResult("Learning", { key, values: values || {}, tone: tone || "neutral", report: report || null });
    return state.lastResult;
};

setup.Learning.readingActivityOptions = function (skills) {
    return {
        intensity: "sedentary",
        heat: "normal",
        skills: ["learning"].concat(skills || [])
    };
};

setup.Learning.performReading = function (minutes, skills) {
    if (setup.Survival && typeof setup.Survival.performActivity === "function") {
        return setup.Survival.performActivity(minutes, setup.Learning.readingActivityOptions(skills));
    }
    setup.GameTime.advance(minutes);
    return { plannedMinutes: minutes, completedMinutes: minutes, interrupted: false };
};

setup.Learning.buyBook = function (bookId) {
    const book = setup.Learning.BOOKS[bookId];
    const state = setup.Learning.ensure();
    if (!book || !setup.Learning.availableBookIds().includes(bookId)) {
        setup.Learning.setResult("learning.library.result.noAccess", {}, "bad");
        return false;
    }
    if (state.books.owned[bookId]) return false;
    if (!setup.Economy.pay(book.price)) {
        setup.Learning.setResult("learning.library.result.noMoney", { price: book.price }, "bad");
        return false;
    }
    state.books.owned[bookId] = true;
    if (state.books.borrowed[bookId]) {
        delete state.books.borrowed[bookId];
        if (setup.CouncilHouse && typeof setup.CouncilHouse.inspectorCareer === "function") {
            const career = setup.CouncilHouse.inspectorCareer();
            if (career && career.borrowedBookId === bookId) career.borrowedBookId = null;
        }
    }
    setup.Learning.setResult("learning.library.result.purchased", { price: book.price }, "good");
    return true;
};

setup.Learning.isBorrowedBook = function (bookId) {
    const state = setup.Learning.ensure();
    return Boolean(state.books.borrowed[String(bookId || "")]);
};

setup.Learning.borrowBook = function (bookId) {
    const id = String(bookId || "");
    const book = setup.Learning.BOOKS[id];
    const state = setup.Learning.ensure();
    if (!book || !setup.Learning.availableBookIds().includes(id)) {
        setup.Learning.setResult("learning.library.result.noAccess", {}, "bad");
        return false;
    }
    if (state.books.owned[id] || state.books.borrowed[id]) return false;
    if (!setup.CouncilHouse || typeof setup.CouncilHouse.inspectorCanBorrow !== "function" || !setup.CouncilHouse.inspectorCanBorrow()) {
        setup.Learning.setResult("learning.library.result.borrowUnavailable", {}, "bad");
        return false;
    }
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    state.books.borrowed[id] = { borrowedDay: day, dueDay: day + 14 };
    const career = setup.CouncilHouse.inspectorCareer();
    career.lastBorrowDay = day;
    career.borrowedBookId = id;
    setup.Learning.setResult("learning.library.result.borrowed", {
        book: setup.Learning.bookName(book),
        date: setup.GameCalendar && setup.GameCalendar.formatDate ? setup.GameCalendar.formatDate(day + 14) : String(day + 14)
    }, "good");
    return true;
};

setup.Learning.readBook = function (bookId, requestedMinutes) {
    const book = setup.Learning.BOOKS[bookId];
    if (!book || !setup.Learning.ownsBook(bookId)) {
        setup.Learning.setResult("learning.homeBooks.result.notOwned", {}, "bad");
        return false;
    }
    const requested = Math.max(0, Number(requestedMinutes) || 0);
    const progress = setup.Learning.bookProgress(bookId);
    if (!setup.Learning.bookReadingOptions(bookId).includes(requested)) return false;
    if (!progress || progress.complete) {
        setup.Learning.setResult("learning.library.result.complete", {}, "neutral");
        return false;
    }

    const remaining = Math.max(0, book.totalMinutes - progress.minutesRead);
    const planned = Math.min(requested, remaining);
    const activity = setup.Learning.performReading(planned, [book.skill]);
    const completed = Math.max(0, Math.min(planned, Number(activity.completedMinutes) || 0));
    if (completed <= 0) {
        setup.Learning.setResult("learning.library.result.interrupted", {}, "bad");
        return false;
    }

    const oldMinutes = progress.minutesRead;
    progress.minutesRead = Math.min(book.totalMinutes, oldMinutes + completed);
    const targetXp = book.xpTotal * (progress.minutesRead / book.totalMinutes);
    const rawGain = Math.max(0, targetXp - progress.xpAwarded);
    const reportEntry = setup.Learning.grantXp(book.skill, rawGain, { source: "book", ignoreTaper: true });
    progress.xpAwarded = Math.min(book.xpTotal, targetXp);
    progress.complete = progress.minutesRead >= book.totalMinutes;
    const report = { source: "book", entries: reportEntry ? [reportEntry] : [] };

    if (progress.complete) {
        setup.Learning.grantKnowledge(book.knowledge || []);
        setup.Learning.setResult("learning.library.result.finished", {
            book: setup.Learning.bookName(book)
        }, "good", report);
    } else if (activity.interrupted || completed < planned * 0.75) {
        setup.Learning.setResult("learning.library.result.partial", {
            minutes: completed
        }, "bad", report);
    } else {
        setup.Learning.setResult("learning.library.result.read", {
            minutes: completed
        }, "good", report);
    }
    return true;
};

setup.Learning.requestReadOwnedBook = function (bookId, requestedMinutes, afterAction) {
    const book = setup.Learning.BOOKS[String(bookId || "")];
    const minutes = Math.max(0, Number(requestedMinutes) || 0);
    if (!book) return false;
    const run = () => {
        const result = setup.Learning.readOwnedBook(bookId, minutes);
        if (typeof afterAction === "function") afterAction(result);
        return result;
    };
    const options = setup.Learning.readingActivityOptions([book.skill]);
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(minutes, options, run)) return true;
    return run();
};

setup.Learning.renderOwnedBooks = function (container, options) {
    const settings = options || {};
    const state = setup.Learning.ensure();
    const ids = setup.Learning.ownedBookIds();
    const wrapper = document.createElement("div");
    wrapper.className = "learning-owned-books";

    const lead = document.createElement("p");
    lead.className = "central-modal-lead";
    const prefix = settings.inventory ? "learning.inventoryBooks" : "learning.homeBooks";
    lead.textContent = setup.t(ids.length ? `${prefix}.description` : `${prefix}.empty`);
    wrapper.appendChild(lead);

    ids.forEach(id => {
        const book = setup.Learning.BOOKS[id];
        const reading = setup.Learning.bookProgress(id);
        const card = document.createElement("section");
        card.className = "learning-book-card";
        const heading = document.createElement("h4");
        heading.textContent = setup.Learning.bookName(book);
        const description = document.createElement("p");
        description.textContent = setup.Learning.bookDescription(book);
        const details = document.createElement("p");
        details.className = "learning-skill-progress";
        details.textContent = setup.t("learning.library.bookDetails", {
            skill: setup.Learning.skillName(book.skill),
            level: book.level,
            hours: book.totalMinutes / 60
        });
        const progress = document.createElement("p");
        progress.className = "learning-skill-progress";
        progress.textContent = setup.Learning.bookProgressText(id);
        const loan = state.books.borrowed[id];
        const loanNote = loan ? document.createElement("p") : null;
        if (loanNote) {
            loanNote.className = "learning-skill-progress";
            loanNote.textContent = setup.t("learning.library.borrowedUntil", {
                date: setup.GameCalendar && setup.GameCalendar.formatDate ? setup.GameCalendar.formatDate(loan.dueDay) : String(loan.dueDay)
            });
        }
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";

        if (reading.complete) {
            const done = document.createElement("button");
            done.type = "button";
            done.className = "central-action";
            done.textContent = setup.t("learning.library.complete");
            done.disabled = true;
            actions.appendChild(done);
        } else {
            setup.Learning.bookReadingOptions(id).forEach(minutes => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "central-action";
                const exactRemainder = !setup.Learning.BOOK_READING_SESSIONS.includes(minutes);
                button.textContent = exactRemainder
                    ? setup.t("learning.inventoryBooks.finishSession", { minutes })
                    : setup.t("learning.inventoryBooks.readSession", { hours: minutes / 60 });
                button.addEventListener("click", () => {
                    setup.Learning.requestReadOwnedBook(id, minutes, () => {
                        if (typeof settings.refresh === "function") {
                            settings.refresh();
                        } else if (settings.modal && setup.GameModal) {
                            setup.GameModal.close({ silent: true });
                            setup.Learning.openHomeBooks();
                        } else if (setup.Navigation && typeof setup.Navigation.refresh === "function") {
                            setup.Navigation.refresh(State.passage || "BastionHome");
                        }
                    });
                });
                actions.appendChild(button);
            });
        }
        card.append(heading, description, details, progress);
        if (loanNote) card.appendChild(loanNote);
        card.appendChild(actions);
        // Presentation adapters can reuse the same genuine book controls and
        // descriptions without mounting a second book list in the inventory.
        if (typeof settings.onCard === "function") settings.onCard({
            id, name: heading.textContent, description: description.textContent,
            details: [details.textContent, progress.textContent, ...(loanNote ? [loanNote.textContent] : [])],
            actions: Array.from(actions.children)
        });
        wrapper.appendChild(card);
    });

    container.appendChild(wrapper);
};

setup.Learning.readOwnedBook = function (bookId, requestedMinutes) {
    if (!setup.Learning.ownsBook(bookId)) {
        setup.Learning.setResult("learning.homeBooks.result.notOwned", {}, "bad");
        return false;
    }
    return setup.Learning.readBook(bookId, requestedMinutes);
};

setup.Learning.openHomeBooks = function () {
    if (!setup.GameModal || typeof setup.GameModal.open !== "function") return false;
    setup.GameModal.open(setup.t("learning.homeBooks.title"), content => {
        setup.Learning.renderLastResult(content);
        setup.Learning.renderOwnedBooks(content, { modal: true });
    }, "learning-home-books-modal");
    return true;
};

setup.Learning.trainingFee = function () {
    return setup.Careers && typeof setup.Careers.hasPerk === "function" && setup.Careers.hasPerk("trainingFree")
        ? 0 : setup.Learning.TRAINING_FEE;
};

setup.Learning.trainingAccessLabel = function () {
    if (setup.Careers && typeof setup.Careers.hasPerk === "function") {
        if (setup.Careers.hasPerk("trainingFree")) return setup.t("barracks.training.access.free");
        if (setup.Careers.hasPerk("trainingRoom")) return setup.t("barracks.training.access.guard");
    }
    return setup.t("barracks.training.access.paid");
};

setup.Learning.trainingActivityOptions = function (skillId) {
    return {
        intensity: skillId === "composure" ? "light" : ["strength", "endurance", "combat"].includes(skillId) ? "heavy" : "moderate",
        heat: skillId === "composure" ? "normal" : "warm",
        skills: [skillId, "endurance"],
        multiplier: 1.08
    };
};

setup.Learning.requestTraining = function (skillId, afterAction) {
    const run = () => {
        const result = setup.Learning.train(skillId);
        if (typeof afterAction === "function") afterAction(result);
        return result;
    };
    if (!setup.Learning.availableTrainingSkills().includes(skillId)) return false;
    const options = setup.Learning.trainingActivityOptions(skillId);
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(setup.Learning.TRAINING_MINUTES, options, run)) return true;
    return run();
};

setup.Learning.train = function (skillId) {
    const state = setup.Learning.ensure();
    if (!setup.Learning.availableTrainingSkills().includes(skillId)) return false;
    if (state.daily.trainingSessions >= setup.Learning.TRAINING_DAILY_LIMIT) {
        setup.Learning.setResult("barracks.training.result.limit", {}, "bad");
        return false;
    }
    const fee = setup.Learning.trainingFee();
    if (fee > 0 && !setup.Economy.pay(fee)) {
        setup.Learning.setResult("learning.result.noMoney", {}, "bad");
        return false;
    }
    const activity = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(setup.Learning.TRAINING_MINUTES, setup.Learning.trainingActivityOptions(skillId))
        : (setup.GameTime.advance(setup.Learning.TRAINING_MINUTES), { plannedMinutes: setup.Learning.TRAINING_MINUTES, completedMinutes: setup.Learning.TRAINING_MINUTES, interrupted: false });
    if (setup.GameTime.terminalState()) return false;
    const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function"
        ? setup.Survival.activityCompletionRatio(activity)
        : 1;
    if (ratio >= 0.35) state.daily.trainingSessions += 1;
    if (ratio < 0.7) {
        setup.Learning.setResult("barracks.training.result.interrupted", {}, "bad");
        return false;
    }
    const report = setup.Learning.grantSkillSet([skillId], "training", { primaryXp: 10, secondaryXp: 0, ratio });
    let injury = null;
    if (setup.Survival && typeof setup.Survival.maybeWorkInjury === "function") {
        injury = setup.Survival.maybeWorkInjury({
            source: "barracksTraining",
            outcome: ratio >= 0.95 ? "success" : "partial",
            baseRisk: 2 + state.daily.trainingSessions * 2,
            difficulty: 5 + state.daily.trainingSessions * 2,
            skills: [skillId, "endurance"],
            intensity: setup.Learning.GUARD_DRILLS.includes(skillId) ? setup.Learning.trainingActivityOptions(skillId).intensity : "heavy",
            injuryTypes: ["bruise", "crush", "laceration"]
        });
    }
    setup.Learning.setResult("barracks.training.result.completed", {}, injury ? "bad" : "good", report);
    if (injury) {
        state.lastResult.injury = setup.Survival.injuryResultText(injury);
    }
    return true;
};

setup.Learning.takeMentorLesson = function (skillId, options) {
    const skill = String(skillId || "");
    const supplied = options || {};
    const inline = Boolean(supplied.inline);
    const respond = (success, text) => {
        if (inline) return { success: Boolean(success), text: String(text || "") };
        if (text) setup.Learning.showMessage(text);
        return Boolean(success);
    };

    if (!setup.Learning.skillExists(skill) || !setup.Mentors || typeof setup.Mentors.person !== "function") {
        return respond(false, setup.t("conversation.mentor.refusal.generic"));
    }
    if (!setup.Mentors.isDiscovered(skill)) {
        return respond(false, setup.t("conversation.mentor.refusal.generic"));
    }
    const candidate = setup.Mentors.person(skill);
    if (!candidate || candidate.alive === false) {
        return respond(false, setup.t("conversation.mentor.refusal.generic"));
    }

    const settings = Object.assign({}, setup.Mentors.lesson(skill), supplied);
    const relationRequirement = settings.relation || setup.Mentors.relationRequirement(skill);
    const relation = candidate.playerRelation || {};
    if (!settings.negotiated
        && ((Number(relation.familiarity) || 0) < Math.max(0, Number(relationRequirement.familiarity) || 0)
            || (Number(relation.trust) || 0) < Number(relationRequirement.trust || 0)
            || (Number(relation.respect) || 0) < Number(relationRequirement.respect || 0))) {
        return respond(false, setup.t("career.learning.mentor.refused", {
            name: setup.World.personName(candidate),
            skill: setup.Mentors.skillLabel ? setup.Mentors.skillLabel(skill) : skill
        }));
    }

    const state = setup.Learning.ensure();
    const key = `${skill}:${candidate.id}`;
    if (state.daily.mentors[key]) {
        return respond(false, setup.t("career.learning.mentor.used"));
    }
    const cost = Math.max(0, Number(settings.cost) || 0);
    if (cost && !setup.Economy.pay(cost)) {
        return respond(false, setup.t("learning.result.noMoney"));
    }
    const minutes = Math.max(30, Number(settings.minutes) || 90);
    const activity = setup.Learning.performReading(minutes, [skill]);
    const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function"
        ? setup.Survival.activityCompletionRatio(activity) : 1;
    if (ratio < 0.75) {
        return respond(false, setup.t("learning.result.interrupted"));
    }
    state.daily.mentors[key] = true;
    const report = setup.Learning.grantSkillSet([skill], "mentor", { primaryXp: Number(settings.xp) || 18, secondaryXp: 0, ratio });
    const learning = setup.Learning.reportText(report);
    const text = setup.t("career.learning.mentor.resultNamed", {
        name: setup.World.personName(candidate)
    }) + (learning ? `\n\n${learning}` : "");
    return respond(true, text);
};

setup.Learning.showMessage = function (text) {
    if (setup.GameModal && typeof setup.GameModal.open === "function") {
        setup.GameModal.open(setup.t("career.learning.mentor.title"), content => {
            const paragraph = document.createElement("p");
            paragraph.style.whiteSpace = "pre-line";
            paragraph.textContent = text;
            content.appendChild(paragraph);
        }, "learning-result-modal");
    }
};

setup.Learning.renderLastResult = function (container) {
    const result = setup.Learning.ensure().lastResult;
    if (!result || !container || setup.ActionResults?.shouldHideInline(result)) return;
    const box = document.createElement("div");
    box.className = `central-result central-result-${result.tone || "neutral"}`;
    const paragraph = document.createElement("p");
    let text = setup.t(result.key, result.values || {});
    if (result.report) {
        const learning = setup.Learning.reportText(result.report, { hideXp: result.report.source === "book" });
        if (learning) text += `\n\n${learning}`;
    }
    if (result.injury) text += `\n\n${setup.t("barracks.training.result.injury", { injury: result.injury })}`;
    paragraph.style.whiteSpace = "pre-line";
    paragraph.textContent = text;
    box.appendChild(paragraph);
    container.appendChild(box);
    setup.EventLedger.observeResult(result);
};

setup.Learning.renderLibrary = function (container) {
    const state = setup.Learning.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel council-learning-library";

    const summary = document.createElement("section");
    summary.className = "central-summary council-summary";
    setup.CouncilHouse.addInfo(summary, setup.t("learning.library.status.tokens"), String(setup.Economy.tokens()));
    setup.CouncilHouse.addInfo(summary, setup.t("learning.library.status.stock"), String(setup.Learning.libraryStock().length));
    setup.CouncilHouse.addInfo(summary, setup.t("learning.library.status.owned"), String(Object.keys(state.books.owned).filter(id => state.books.owned[id]).length));
    setup.CouncilHouse.addInfo(summary, setup.t("learning.library.status.knowledge"), String(Object.keys(state.knowledge).filter(id => state.knowledge[id]).length));
    wrapper.appendChild(summary);
    setup.Learning.renderLastResult(wrapper);
    if (setup.Sabotage && typeof setup.Sabotage.closed === "function" && setup.Sabotage.closed("council:library")) {
        const warning = document.createElement("p");
        warning.className = "district-warning sabotage-warning";
        warning.textContent = setup.t("sabotage.blocked.library");
        wrapper.appendChild(warning);
        container.appendChild(wrapper);
        return;
    }

    const group = setup.CouncilHouse.renderGroup(wrapper, "learning.library.group", "learning.library.group.description");
    const visibleIds = setup.Learning.availableBookIds();
    visibleIds.sort((leftId, rightId) => {
        const left = setup.Learning.BOOKS[leftId];
        const right = setup.Learning.BOOKS[rightId];
        const skillCompare = setup.Learning.skillName(left.skill).localeCompare(setup.Learning.skillName(right.skill));
        return skillCompare || left.level - right.level;
    });

    visibleIds.forEach(id => {
        const book = setup.Learning.BOOKS[id];
        const card = document.createElement("section");
        card.className = "learning-book-card";
        const heading = document.createElement("h4");
        heading.textContent = setup.Learning.bookName(book);
        const description = document.createElement("p");
        description.textContent = setup.Learning.bookDescription(book);
        const details = document.createElement("p");
        details.className = "learning-skill-progress";
        details.textContent = setup.t("learning.library.bookDetails", {
            skill: setup.Learning.skillName(book.skill),
            level: book.level,
            hours: book.totalMinutes / 60
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CouncilHouse.addButton(actions,
            setup.t(state.books.owned[id] ? "learning.library.owned" : "learning.library.buy", { price: book.price }),
            () => { setup.Learning.buyBook(id); setup.Navigation.refresh("CouncilLibrary"); },
            { disabled: Boolean(state.books.owned[id]) });
        if (setup.CouncilHouse && setup.CouncilHouse.inspectorGrade && setup.CouncilHouse.inspectorGrade() >= 1 && !state.books.owned[id]) {
            const loan = state.books.borrowed[id];
            const canBorrow = setup.CouncilHouse.inspectorCanBorrow();
            const label = loan
                ? setup.t("learning.library.borrowedUntil", { date: setup.GameCalendar.formatDate(loan.dueDay) })
                : canBorrow ? setup.t("learning.library.borrowFree")
                    : setup.t("learning.library.borrowCooldown", { days: setup.CouncilHouse.inspectorBorrowDaysRemaining() });
            setup.CouncilHouse.addButton(actions, label, () => {
                setup.Learning.borrowBook(id);
                setup.Navigation.refresh("CouncilLibrary");
            }, { disabled: Boolean(loan) || !canBorrow });
        }
        card.append(heading, description, details, actions);
        group.appendChild(card);
    });
    container.appendChild(wrapper);
};

setup.Learning.renderTraining = function (container) {
    const state = setup.Learning.ensure();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel barracks-training-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary barracks-summary";
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.training.status.sessions"), `${state.daily.trainingSessions}/${setup.Learning.TRAINING_DAILY_LIMIT}`);
    setup.DistrictUI.addInfoRow(summary, setup.t("barracks.training.status.access"), setup.Learning.trainingAccessLabel());
    wrapper.appendChild(summary);
    setup.Learning.renderLastResult(wrapper);
    const group = setup.DistrictUI.renderActionGroup(wrapper, "barracks.training.group", "barracks.training.group.description");
    const fee = setup.Learning.trainingFee();
    setup.Learning.availableTrainingSkills().forEach(skillId => {
        const label = fee > 0
            ? setup.t("barracks.training.action", { skill: setup.Learning.skillName(skillId), minutes: setup.Learning.TRAINING_MINUTES, fee })
            : setup.t("barracks.training.action.free", { skill: setup.Learning.skillName(skillId), minutes: setup.Learning.TRAINING_MINUTES });
        setup.DistrictUI.addButton(group, label, () => {
            setup.Learning.requestTraining(skillId, () => setup.Navigation.refresh("BarracksTrainingRoom"));
        }, {
            disabled: state.daily.trainingSessions >= setup.Learning.TRAINING_DAILY_LIMIT || setup.CharacterCreation.skillValue(skillId) >= setup.CharacterCreation.skillCap(skillId)
        });
    });
    container.appendChild(wrapper);
    if (setup.FightClub && typeof setup.FightClub.renderTrainingAccess === "function") {
        setup.FightClub.renderTrainingAccess(container);
    }
};

Macro.add("learninglibrary", { handler() { setup.Learning.renderLibrary(this.output); } });
Macro.add("barrackstraining", { handler() { setup.Learning.renderTraining(this.output); } });
