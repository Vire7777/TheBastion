"use strict";

/*
 * SOUPIR: The Bastion
 * Reusable human brawl mini-game.
 *
 * Narrative features decide why a fight starts and what its outcome means.
 * This service owns only the physical exchange, timing UI and immediate
 * physical consequences so it can be reused by any district or career.
 */
setup.FightMinigame = setup.FightMinigame || {};
setup.FightMinigame.MAX_EXCHANGES = 6;
setup.FightMinigame._session = null;
setup.FightMinigame._animationFrame = null;
setup.FightMinigame._keyboardHandler = null;
setup.FightMinigame._resolveTimer = null;
setup.FightMinigame.RESULT_HOLD_MS = 1500;

setup.FightMinigame.skill = function (id) {
    return setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function"
        ? Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0)
        : 0;
};

setup.FightMinigame.personName = function (person) {
    if (!person) return "?";
    return [person.firstName, person.lastName].filter(Boolean).join(" ") || String(person.name || person.id || "?");
};

setup.FightMinigame.playerStats = function () {
    return {
        strength: setup.FightMinigame.skill("strength"),
        agility: setup.FightMinigame.skill("agility"),
        endurance: setup.FightMinigame.skill("endurance"),
        combat: setup.FightMinigame.skill("combat"),
        observation: setup.FightMinigame.skill("observation")
    };
};

setup.FightMinigame.opponentStats = function (person) {
    const appearance = person && person.appearance || {};
    const personality = person && person.personality || {};
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    const muscular = ({ low: 0, light: 1, developed: 3, powerful: 5 })[appearance.musculature] || 1;
    const mass = ({ underweight: -1, slim: 0, average: 1, plump: 1, heavy: 2 })[appearance.bodyMass] || 0;
    const aggression = Number(personality.aggression) || 40;
    const courage = Number(personality.courage) || 40;
    const discipline = Number(personality.discipline) || 40;
    const occupation = String(person && person.occupation || "");
    const combatJob = /guard|burner|hunter|patrol|soldier|mercenary/i.test(occupation) ? 2 : 0;
    const hot = traits.includes("hotTempered") ? 1 : 0;
    return {
        strength: setup.Utils.clamp(2 + muscular + mass + combatJob, 1, 10),
        agility: setup.Utils.clamp(3 + Math.round((discipline - 40) / 25) + combatJob, 1, 9),
        endurance: setup.Utils.clamp(3 + muscular + Math.round((courage - 40) / 25), 1, 10),
        combat: setup.Utils.clamp(2 + combatJob + hot + Math.round((aggression - 40) / 25), 1, 9),
        observation: setup.Utils.clamp(2 + Math.round((discipline - 35) / 25), 1, 8),
        aggression: setup.Utils.clamp(aggression, 0, 100),
        courage: setup.Utils.clamp(courage, 0, 100)
    };
};

setup.FightMinigame.opponentGroupStats = function (people) {
    const opponents = Array.isArray(people) ? people.filter(Boolean) : [];
    if (!opponents.length) return setup.FightMinigame.opponentStats(null);
    if (opponents.length === 1) return setup.FightMinigame.opponentStats(opponents[0]);
    const profiles = opponents.map(person => setup.FightMinigame.opponentStats(person));
    const max = key => Math.max(...profiles.map(profile => Number(profile[key]) || 0));
    const average = key => profiles.reduce((sum, profile) => sum + (Number(profile[key]) || 0), 0) / profiles.length;
    const extra = opponents.length - 1;
    return {
        strength: setup.Utils.clamp(max("strength") + extra, 1, 12),
        agility: setup.Utils.clamp(max("agility") + Math.floor(extra / 2), 1, 10),
        endurance: setup.Utils.clamp(max("endurance") + extra, 1, 12),
        combat: setup.Utils.clamp(max("combat") + extra, 1, 11),
        observation: setup.Utils.clamp(max("observation") + Math.floor(extra / 2), 1, 9),
        aggression: setup.Utils.clamp(average("aggression") + extra * 5, 0, 100),
        courage: setup.Utils.clamp(max("courage") + extra * 8, 0, 100)
    };
};

setup.FightMinigame.groupName = function (people) {
    const names = (Array.isArray(people) ? people : []).filter(Boolean).map(setup.FightMinigame.personName);
    if (names.length <= 1) return names[0] || "?";
    if (names.length === 2) return `${names[0]} & ${names[1]}`;
    return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
};

setup.FightMinigame.totalInjurySeverity = function () {
    if (!setup.PlayerState || typeof setup.PlayerState.injuries !== "function") return 0;
    return setup.PlayerState.injuries().reduce((sum, injury) => sum + Math.max(0, Number(injury && injury.severity) || 0), 0);
};

setup.FightMinigame.conditionPenalty = function () {
    const fatigue = Number(setup.PlayerState.fatigue()) || 0;
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    const health = Number(setup.PlayerState.health());
    const injury = setup.FightMinigame.totalInjurySeverity();
    return setup.Utils.clamp(
        Math.max(0, fatigue - 45) * 0.12
        + Math.max(0, hunger - 55) * 0.08
        + Math.max(0, thirst - 50) * 0.11
        + Math.max(0, 65 - health) * 0.10
        + Math.min(18, injury * 0.10),
        0,
        35
    );
};

setup.FightMinigame.timingMastery = function (session, actionId) {
    const stats = session && session.playerStats || {};
    const combat = setup.Utils.clamp(Number(stats.combat) || 0, 0, 5);
    const agility = setup.Utils.clamp(Number(stats.agility) || 0, 0, 5);
    const endurance = setup.Utils.clamp(Number(stats.endurance) || 0, 0, 5);
    const observation = setup.Utils.clamp(Number(stats.observation) || 0, 0, 5);

    // Each action has one dominant skill. Secondary characteristics help, but
    // can never replace mastery of the action itself. A level-5 dominant skill
    // therefore always reaches the full x5 timing-window scale requested by
    // the combat design, while a level-0 novice starts with a tiny window.
    let mastery = actionId === "dodge"
        ? agility + combat * 0.20 + observation * 0.10
        : actionId === "block"
            ? combat + endurance * 0.20
            : combat + agility * 0.20;
    if (session && session.openingBonus && actionId === "strike") mastery += 1;
    if (setup.TraitEffects && typeof setup.TraitEffects.fightMasteryModifier === "function") {
        mastery += setup.TraitEffects.fightMasteryModifier(actionId);
    }
    return setup.Utils.clamp(mastery, 0, 5);
};

setup.FightMinigame.actionConfig = function (session, actionId) {
    const stats = session.playerStats;
    const penalty = setup.FightMinigame.conditionPenalty();
    const traversalMsBase = actionId === "block" ? 1200 : actionId === "dodge" ? 1100 : 1000;
    const mastery = setup.FightMinigame.timingMastery(session, actionId);

    // Window scale: mastery 0 = x1, mastery 5 = x5. On the normal rendered
    // meter this is roughly 2 mm green / 4 mm yellow for a complete novice,
    // growing to about 1 cm / 2 cm at mastery 5. Poor physical condition eats
    // into the skill-derived bonus, but never removes the novice floor.
    const usableSkill = mastery * setup.Utils.clamp(1 - penalty * 0.018, 0.35, 1);
    const widthMultiplier = 1 + usableSkill * 0.80;
    const green = 1.25 * widthMultiplier;
    const yellow = 2.50 * widthMultiplier;

    // Speed remains action-specific. Skills provide only a modest reaction-time
    // bonus; most of character progression is now expressed through the size
    // of the success windows rather than making the cursor dramatically slower.
    const traversalMs = setup.Utils.clamp(
        traversalMsBase + stats.observation * 12 + stats.agility * 6 - penalty * 6,
        800,
        1500
    );
    return {
        green: setup.Utils.clamp(green, 1.25, 6.25),
        yellow: setup.Utils.clamp(yellow, 2.50, 12.50),
        mastery,
        traversalMs,
        speed: 100 / traversalMs,
        targetCenter: 50
    };
};

setup.FightMinigame.rollTargetCenter = function (session, actionId) {
    const exchange = Math.max(1, Math.floor(Number(session && session.exchange) || 1));
    const opponentId = session && session.opponent && session.opponent.id ? session.opponent.id : "unknown";
    // Keep the useful zones away from the bar edges while moving them enough
    // from exchange to exchange that the player cannot simply memorize centre.
    return setup.RNG.int(26, 74, `fight-timing-target-${opponentId}-${exchange}-${actionId}`);
};

setup.FightMinigame.timingGrade = function (position, config) {
    const centre = setup.Utils.clamp(Number(config && config.targetCenter) || 50, 0, 100);
    const distance = Math.abs(setup.Utils.clamp(Number(position) || 0, 0, 100) - centre);
    if (distance <= config.green / 2) return "excellent";
    if (distance <= config.yellow / 2) return "good";
    return "bad";
};

setup.FightMinigame.createSession = function (options) {
    const settings = options || {};
    const opponents = Array.isArray(settings.opponents) && settings.opponents.length
        ? settings.opponents.filter(Boolean)
        : settings.opponent ? [settings.opponent] : [];
    const opponent = opponents[0] || null;
    if (!opponent) throw new Error("FightMinigame requires an opponent.");
    const player = setup.FightMinigame.playerStats();
    const enemy = setup.FightMinigame.opponentGroupStats(opponents);
    const groupSize = Math.max(1, opponents.length);
    const playerPool = setup.Utils.clamp(55 + player.endurance * 7 + player.strength * 2 - setup.FightMinigame.conditionPenalty(), 35, 105);
    const opponentPool = setup.Utils.clamp(52 + enemy.endurance * 7 + enemy.strength * 2 + (groupSize - 1) * 14, 40, 155);
    return {
        id: setup.RNG.id("fight"),
        opponentId: opponent.id || null,
        opponent,
        opponents,
        groupSize,
        opponentName: String(settings.opponentName || setup.FightMinigame.groupName(opponents)),
        context: String(settings.context || "generic"),
        stakes: String(settings.stakes || "brawl"),
        maxExchanges: setup.Utils.clamp(Math.floor(Number(settings.maxExchanges) || setup.FightMinigame.MAX_EXCHANGES), 3, 8),
        exchange: 1,
        playerStats: player,
        opponentStats: enemy,
        playerCondition: playerPool,
        playerMaxCondition: playerPool,
        opponentCondition: opponentPool,
        opponentMaxCondition: opponentPool,
        openingBonus: false,
        openingDisadvantage: Boolean(settings.openingDisadvantage),
        onFinish: typeof settings.onFinish === "function" ? settings.onFinish : null,
        lastFeedback: String(settings.introText || ""),
        ended: false
    };
};

setup.FightMinigame.opponentDamage = function (session, grade, actionId) {
    const enemy = session.opponentStats;
    const player = session.playerStats;
    let base = 8 + enemy.strength * 1.8 + enemy.combat * 1.2 - player.endurance * 0.7;
    if (session.openingDisadvantage) {
        base += 7;
        session.openingDisadvantage = false;
    }
    if (Number(session.groupSize) > 1) base *= 1 + (Number(session.groupSize) - 1) * 0.24;
    if (actionId === "block") base *= grade === "bad" ? 0.55 : 0.20;
    return Math.max(2, Math.round(base));
};

setup.FightMinigame.playerDamage = function (session, grade) {
    const player = session.playerStats;
    const enemy = session.opponentStats;
    const multiplier = grade === "excellent" ? 1.35 : 0.88;
    return Math.max(3, Math.round((7 + player.strength * 2 + player.combat * 1.4 - enemy.endurance * 0.55) * multiplier));
};

setup.FightMinigame.shouldYield = function (session) {
    if (session.opponentCondition <= 0) return false;
    const fraction = session.opponentCondition / Math.max(1, session.opponentMaxCondition);
    const groupResistance = Math.max(0, (Number(session.groupSize) || 1) - 1) * 14;
    const pressure = (1 - fraction) * 100 + (50 - session.opponentStats.courage) * 0.45 - groupResistance;
    if (pressure < 56) return false;
    return setup.RNG.chance(setup.Utils.clamp(28 + pressure * 0.55, 30, 82), "fight-yield");
};

setup.FightMinigame.resolveExchange = function (session, actionId, grade) {
    let feedbackKey = `fight.minigame.feedback.${actionId}.${grade}`;
    if (actionId === "strike") {
        if (grade === "excellent" || grade === "good") {
            session.opponentCondition = Math.max(0, session.opponentCondition - setup.FightMinigame.playerDamage(session, grade));
            if (grade === "good" && setup.RNG.chance(34 + session.opponentStats.combat * 3, "fight-counter")) {
                session.playerCondition = Math.max(0, session.playerCondition - setup.FightMinigame.opponentDamage(session, "good", actionId));
            }
        } else {
            session.playerCondition = Math.max(0, session.playerCondition - setup.FightMinigame.opponentDamage(session, grade, actionId));
        }
        session.openingBonus = false;
    } else if (actionId === "dodge") {
        if (grade === "excellent") session.openingBonus = true;
        else if (grade === "bad") session.playerCondition = Math.max(0, session.playerCondition - setup.FightMinigame.opponentDamage(session, grade, actionId));
    } else {
        setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + 2, 0, 100));
        session.playerCondition = Math.max(0, session.playerCondition - setup.FightMinigame.opponentDamage(session, grade, actionId));
        session.openingBonus = grade === "excellent";
    }
    session.lastFeedback = setup.t(feedbackKey, { name: session.opponentName });
    return session;
};

setup.FightMinigame.playerInjury = function (session, outcome) {
    if (!setup.Survival || typeof setup.Survival.addInjury !== "function") return null;
    const damage = Math.max(0, session.playerMaxCondition - session.playerCondition);
    if (damage < 10 && !["loss", "draw"].includes(outcome)) return null;
    const severity = setup.Utils.clamp(Math.round(6 + damage * 0.28 + (outcome === "loss" ? 5 : 0)), 6, 32);
    return setup.Survival.addInjury("bruise", severity, { source: `fight:${session.context}` });
};

setup.FightMinigame.opponentInjury = function (session, outcome) {
    const people = Array.isArray(session && session.opponents) && session.opponents.length
        ? session.opponents
        : [session && session.opponent].filter(Boolean);
    if (!people.length) return null;
    const damage = Math.max(0, session.opponentMaxCondition - session.opponentCondition);
    if (damage < 16 && outcome !== "overkill") return null;
    let primary = null;
    people.forEach((person, index) => {
        if (!person || !person.state) return;
        const scale = index === 0 ? 1 : Math.max(0.45, 0.72 - index * 0.08);
        const injury = {
            type: "bruise",
            severity: setup.Utils.clamp(Math.round((5 + damage * 0.25 + (outcome === "overkill" ? 8 : 0)) * scale), 4, 36),
            source: `fight:${session.context}`
        };
        if (!person.state.injury || Number(person.state.injury.severity) < injury.severity) person.state.injury = injury;
        if (!primary) primary = injury;
    });
    return primary;
};


setup.FightMinigame.cleanupAnimation = function () {
    if (setup.FightMinigame._animationFrame !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(setup.FightMinigame._animationFrame);
    }
    setup.FightMinigame._animationFrame = null;
    if (setup.FightMinigame._resolveTimer !== null && typeof clearTimeout === "function") {
        clearTimeout(setup.FightMinigame._resolveTimer);
    }
    setup.FightMinigame._resolveTimer = null;
    if (setup.FightMinigame._keyboardHandler && typeof document !== "undefined") {
        document.removeEventListener("keydown", setup.FightMinigame._keyboardHandler);
    }
    setup.FightMinigame._keyboardHandler = null;
};

setup.FightMinigame.finish = function (outcome) {
    const session = setup.FightMinigame._session;
    if (!session || session.ended) return null;
    session.ended = true;
    setup.FightMinigame.cleanupAnimation();
    const injury = setup.FightMinigame.playerInjury(session, outcome);
    const opponentInjury = setup.FightMinigame.opponentInjury(session, outcome);
    setup.PlayerState.setFatigue(setup.Utils.clamp((Number(setup.PlayerState.fatigue()) || 0) + 4 + session.exchange, 0, 100));
    setup.PlayerState.adjustStress((outcome === "loss" ? 6 : outcome === "overkill" ? 5 : -2));
    if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(15, { suppressEvents: true });
    const result = { outcome, injury, opponentInjury, session };
    const callback = session.onFinish;
    setup.FightMinigame._session = null;
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    if (callback) callback(result);
    return result;
};

setup.FightMinigame.conditionBar = function (label, value, maximum) {
    const wrap = document.createElement("div");
    wrap.className = "fight-condition";
    const head = document.createElement("div");
    head.className = "fight-condition-label";
    head.textContent = label;
    const track = document.createElement("div");
    track.className = "fight-condition-track";
    const fill = document.createElement("div");
    fill.className = "fight-condition-fill";
    fill.style.width = `${setup.Utils.clamp((Number(value) / Math.max(1, Number(maximum))) * 100, 0, 100)}%`;
    track.appendChild(fill); wrap.append(head, track); return wrap;
};

setup.FightMinigame.renderStatus = function (content, session) {
    const line = document.createElement("div"); line.className = "fight-exchange";
    line.textContent = setup.t("fight.minigame.exchange", { current: session.exchange, max: session.maxExchanges });
    content.appendChild(line);
    const grid = document.createElement("div"); grid.className = "fight-status-grid";
    grid.appendChild(setup.FightMinigame.conditionBar(setup.t("fight.minigame.player"), session.playerCondition, session.playerMaxCondition));
    grid.appendChild(setup.FightMinigame.conditionBar(setup.t("fight.minigame.opponent", { name: session.opponentName }), session.opponentCondition, session.opponentMaxCondition));
    content.appendChild(grid);
};

setup.FightMinigame.canUseIrritantSpray = function () {
    return Boolean(setup.OldWorldRelics
        && typeof setup.OldWorldRelics.owns === "function"
        && setup.OldWorldRelics.owns("peddlerIrritantSpray")
        && setup.OldWorldRelics.charges("peddlerIrritantSpray") > 0);
};

setup.FightMinigame.useIrritantSpray = function () {
    const session = setup.FightMinigame._session;
    if (!session || !setup.FightMinigame.canUseIrritantSpray()) return false;
    if (!setup.OldWorldRelics.consumeCharge("peddlerIrritantSpray", 1)) return false;
    session.usedIrritantSpray = true;
    session.openingBonus = true;
    session.opponentCondition = Math.max(1, session.opponentCondition - 18);
    session.lastFeedback = setup.t("fight.minigame.feedback.irritantSpray", {
        name: session.opponentName,
        charges: setup.OldWorldRelics.charges("peddlerIrritantSpray")
    });
    if (setup.FightMinigame.shouldYield(session)) return setup.FightMinigame.renderYield();
    session.exchange += 1;
    if (session.exchange > session.maxExchanges) return setup.FightMinigame.finish("draw");
    setup.FightMinigame.renderChoices();
    return true;
};

setup.FightMinigame.renderChoices = function () {
    const session = setup.FightMinigame._session; if (!session) return;
    setup.GameModal.open(setup.t("fight.minigame.title"), content => {
        setup.FightMinigame.renderStatus(content, session);
        if (session.lastFeedback) {
            const feedback = document.createElement("p"); feedback.className = "fight-feedback"; feedback.textContent = session.lastFeedback; content.appendChild(feedback);
        }
        const actions = document.createElement("div"); actions.className = "fight-action-grid";
        ["strike", "dodge", "block"].forEach(actionId => {
            const button = document.createElement("button"); button.type = "button"; button.className = `fight-action fight-action-${actionId}`;
            const title = document.createElement("strong"); title.textContent = setup.t(`fight.minigame.action.${actionId}`);
            const help = document.createElement("span"); help.textContent = setup.t(`fight.minigame.action.${actionId}.help`);
            button.append(title, help); button.addEventListener("click", () => setup.FightMinigame.renderTiming(actionId)); actions.appendChild(button);
        });
        if (setup.FightMinigame.canUseIrritantSpray()) {
            const spray = document.createElement("button"); spray.type = "button"; spray.className = "fight-action fight-action-spray";
            const title = document.createElement("strong"); title.textContent = setup.t("fight.minigame.action.irritantSpray", { charges: setup.OldWorldRelics.charges("peddlerIrritantSpray") });
            const help = document.createElement("span"); help.textContent = setup.t("fight.minigame.action.irritantSpray.help");
            spray.append(title, help); spray.addEventListener("click", setup.FightMinigame.useIrritantSpray); actions.appendChild(spray);
        }
        content.appendChild(actions);
    }, "fight-minigame-modal is-locked", null, { locked: true });
};

setup.FightMinigame.renderTiming = function (actionId) {
    const session = setup.FightMinigame._session; if (!session) return;
    setup.FightMinigame.cleanupAnimation();
    const config = setup.FightMinigame.actionConfig(session, actionId);
    config.targetCenter = setup.FightMinigame.rollTargetCenter(session, actionId);
    setup.GameModal.open(setup.t("fight.minigame.timing.title"), content => {
        setup.FightMinigame.renderStatus(content, session);
        const hint = document.createElement("p"); hint.className = "fight-timing-hint"; hint.textContent = setup.t("fight.minigame.timing.hint"); content.appendChild(hint);
        const meter = document.createElement("div"); meter.className = "fight-timing-meter";
        const green = document.createElement("div"); green.className = "fight-timing-zone is-green"; green.style.width = `${config.green}%`; green.style.left = `${config.targetCenter - config.green / 2}%`;
        const yellow = document.createElement("div"); yellow.className = "fight-timing-zone is-yellow"; yellow.style.width = `${config.yellow}%`; yellow.style.left = `${config.targetCenter - config.yellow / 2}%`;
        const cursor = document.createElement("div"); cursor.className = "fight-timing-cursor"; cursor.style.left = "0%";
        meter.append(yellow, green, cursor); content.appendChild(meter);
        const button = document.createElement("button"); button.type = "button"; button.className = "fight-timing-button"; button.textContent = setup.t("fight.minigame.timing.button"); content.appendChild(button);
        const resultLine = document.createElement("div"); resultLine.className = "fight-timing-result"; resultLine.setAttribute("aria-live", "polite"); content.appendChild(resultLine);
        let position = 0, direction = 1, previous = null, stopped = false;
        const resolveStoppedTiming = (grade) => {
            setup.FightMinigame._resolveTimer = null;
            setup.FightMinigame.resolveExchange(session, actionId, grade);
            session.lastFeedback = `${setup.t(`fight.minigame.grade.${grade}`)} — ${session.lastFeedback}`;
            if (session.playerCondition <= 0) return setup.FightMinigame.finish("loss");
            if (session.opponentCondition <= 0) return setup.FightMinigame.finish("win");
            if (setup.FightMinigame.shouldYield(session)) return setup.FightMinigame.renderYield();
            session.exchange += 1;
            if (session.exchange > session.maxExchanges) return setup.FightMinigame.finish("draw");
            setup.FightMinigame.renderChoices();
        };
        const stop = () => {
            if (stopped) return;
            stopped = true;
            setup.FightMinigame.cleanupAnimation();
            const grade = setup.FightMinigame.timingGrade(position, config);
            cursor.style.left = `${position}%`;
            cursor.classList.add("is-stopped", `is-${grade}`);
            meter.classList.add("is-stopped", `is-${grade}`);
            resultLine.classList.add(`is-${grade}`);
            resultLine.textContent = setup.t(`fight.minigame.grade.${grade}`);
            button.disabled = true;
            button.classList.add("is-stopped");
            // Keep the exact click position visible before resolving the exchange.
            setup.FightMinigame._resolveTimer = setTimeout(
                () => resolveStoppedTiming(grade),
                setup.FightMinigame.RESULT_HOLD_MS
            );
        };
        button.addEventListener("click", stop);
        setup.FightMinigame._keyboardHandler = event => { if ([" ", "Enter"].includes(event.key)) { event.preventDefault(); stop(); } };
        document.addEventListener("keydown", setup.FightMinigame._keyboardHandler);
        const animate = timestamp => {
            if (stopped) return;
            if (previous === null) previous = timestamp;
            const delta = Math.min(40, Math.max(0, timestamp - previous)); previous = timestamp;
            position += direction * config.speed * delta;
            if (position >= 100) { position = 100; direction = -1; }
            if (position <= 0) { position = 0; direction = 1; }
            cursor.style.left = `${position}%`;
            setup.FightMinigame._animationFrame = requestAnimationFrame(animate);
        };
        if (typeof requestAnimationFrame === "function") setup.FightMinigame._animationFrame = requestAnimationFrame(animate);
    }, "fight-minigame-modal is-locked", null, { locked: true });
};

setup.FightMinigame.renderYield = function () {
    const session = setup.FightMinigame._session; if (!session) return;
    setup.GameModal.open(setup.t("fight.minigame.yield.title"), content => {
        setup.FightMinigame.renderStatus(content, session);
        const text = document.createElement("p"); text.className = "fight-yield-text"; text.textContent = setup.t("fight.minigame.yield.text", { name: session.opponentName }); content.appendChild(text);
        const actions = document.createElement("div"); actions.className = "fight-mercy-actions";
        setup.DistrictUI.addButton(actions, setup.t("fight.minigame.yield.stop"), () => setup.FightMinigame.finish("mercy"), { className: "is-highlighted" });
        setup.DistrictUI.addButton(actions, setup.t("fight.minigame.yield.continue"), () => setup.FightMinigame.finish("overkill"), { className: "is-danger" });
        content.appendChild(actions);
    }, "fight-minigame-modal is-locked", null, { locked: true });
};

setup.FightMinigame.testOpponent = function () {
    let candidates = [];
    const locationId = setup.WorldState && typeof setup.WorldState.locationId === "function"
        ? Number(setup.WorldState.locationId()) || 1
        : 1;
    if (setup.NPC && typeof setup.NPC.presentAt === "function") {
        candidates = setup.NPC.presentAt(locationId).filter(person => person
            && person.alive
            && Number(person.age) >= 18
            && (!person.state || !person.state.illness)
            && (!person.state || !person.state.injury || Number(person.state.injury.severity) < 30));
    }
    if (!candidates.length && setup.NPC && typeof setup.NPC.ensurePopulation === "function") {
        candidates = setup.NPC.ensurePopulation().filter(person => person
            && person.alive
            && Number(person.age) >= 18
            && (!person.state || !person.state.illness)
            && (!person.state || !person.state.injury || Number(person.state.injury.severity) < 30));
    }
    if (candidates.length) {
        return candidates[setup.RNG.int(0, candidates.length - 1, "fight-test-opponent")];
    }
    return {
        id: "fight-test-opponent",
        name: "Test opponent",
        age: 30,
        alive: true,
        occupation: "guard",
        appearance: { musculature: "developed", bodyMass: "average" },
        personality: { aggression: 55, courage: 55, discipline: 50 },
        traits: [],
        state: {}
    };
};

setup.FightMinigame.showTestResult = function (result) {
    const session = result && result.session;
    const outcome = String(result && result.outcome || "draw");
    const name = session && session.opponentName || "?";
    if (!setup.GameModal || typeof setup.GameModal.open !== "function") return result;
    setup.GameModal.open(setup.t("fight.test.result.title"), content => {
        const text = document.createElement("p");
        const key = ["win", "loss", "draw", "mercy", "overkill"].includes(outcome)
            ? `fight.test.result.${outcome}`
            : "fight.test.result.draw";
        text.textContent = setup.t(key, { name });
        content.appendChild(text);
    }, "fight-test-result-modal");
    return result;
};

setup.FightMinigame.startTestFight = function () {
    if (!setup.Debug || typeof setup.Debug.enabled !== "function" || !setup.Debug.enabled()) return null;
    if (setup.FightMinigame._session) return setup.FightMinigame._session;
    const opponent = setup.FightMinigame.testOpponent();
    if (!opponent) return null;
    return setup.FightMinigame.start({
        opponent,
        context: "sidebarTest",
        stakes: "test",
        maxExchanges: 6,
        introText: setup.t("fight.test.intro", { name: setup.FightMinigame.personName(opponent) }),
        onFinish: setup.FightMinigame.showTestResult
    });
};

setup.FightMinigame.start = function (options) {
    if (!setup.GameModal || typeof setup.GameModal.open !== "function") return null;
    setup.FightMinigame.cleanupAnimation();
    setup.FightMinigame._session = setup.FightMinigame.createSession(options || {});
    setup.FightMinigame.renderChoices();
    return setup.FightMinigame._session;
};
