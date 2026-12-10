"use strict";

/*
 * SOUPIR: The Bastion
 * Debug console DOM rendering and sidebar integration.
 * Recording/formatting primitives live in 03-debug-record.js.
 */

setup.Debug.renderEntry = function (entry) {
    const copy = setup.Debug.copy();
    const item = document.createElement("article");
    item.className = `debug-console-entry debug-${entry.type || "raw"}`;

    const heading = document.createElement("div");
    heading.className = "debug-console-entry-heading";
    heading.textContent = entry.label || copy.raw;
    item.appendChild(heading);

    if (entry.type === "check") {
        const result = document.createElement("div");
        const succeeded = setup.Debug.outcomeSucceeded(entry);
        result.className = `debug-console-result ${succeeded ? "debug-success" : "debug-failure"}`;
        result.textContent = setup.Debug.outcomeLabel(entry);
        item.appendChild(result);

        const values = document.createElement("div");
        values.className = "debug-console-values";
        values.textContent = `${copy.roll}: ${entry.roll ?? "—"} · ${copy.target}: ${entry.target ?? "—"}`;
        item.appendChild(values);

        const rule = document.createElement("div");
        rule.className = "debug-console-rule";
        rule.textContent = entry.comparison === "gte" ? copy.higherIsBetter : copy.lowerIsBetter;
        item.appendChild(rule);

        if (entry.score !== null && entry.score !== undefined) {
            const score = document.createElement("div");
            score.className = "debug-console-score";
            score.textContent = `${copy.score}: ${entry.score}`;
            item.appendChild(score);
        }

        if (entry.components && Object.keys(entry.components).length) {
            const details = document.createElement("details");
            details.className = "debug-console-details";
            const summary = document.createElement("summary");
            summary.textContent = copy.details;
            details.appendChild(summary);
            Object.entries(entry.components).forEach(([name, value]) => {
                const numeric = setup.Debug.normalizeNumber(value);
                if (numeric === null || numeric === 0) return;
                const line = document.createElement("div");
                line.textContent = `${setup.Debug.formatComponentName(name)}: ${numeric > 0 ? "+" : ""}${numeric}`;
                details.appendChild(line);
            });
            item.appendChild(details);
        }
    } else if (entry.type === "selection") {
        const selected = document.createElement("div");
        selected.className = "debug-console-values";
        selected.textContent = `${copy.selected}: ${entry.selected || "—"}`;
        item.appendChild(selected);
    } else {
        const values = document.createElement("div");
        values.className = "debug-console-values";
        const range = entry.minimum !== null && entry.maximum !== null
            ? ` [${entry.minimum}–${entry.maximum}]`
            : "";
        values.textContent = `${copy.roll}: ${entry.roll ?? "—"}${range}`;
        item.appendChild(values);
        if (entry.channel && entry.channel !== "utils-random-int") {
            const channel = document.createElement("div");
            channel.className = "debug-console-channel";
            channel.textContent = `${copy.channel}: ${entry.channel}`;
            item.appendChild(channel);
        }
    }

    const explanation = document.createElement("div");
    explanation.className = "debug-console-explanation";
    const explanationLabel = document.createElement("strong");
    explanationLabel.textContent = `${copy.explanation} : `;
    explanation.append(explanationLabel, document.createTextNode(setup.Debug.explanationFor(entry)));
    item.appendChild(explanation);

    return item;
};

setup.Debug.groupHistory = function () {
    const groups = [];
    const byId = new Map();
    setup.Debug._history.forEach(entry => {
        const key = Number(entry.actionId) || 0;
        let group = byId.get(key);
        if (!group) {
            group = {
                actionId: key,
                action: entry.action || setup.Debug.copy().noAction,
                day: entry.day,
                hour: entry.hour,
                minute: entry.minute,
                location: entry.location,
                difficulty: entry.difficulty,
                entries: []
            };
            byId.set(key, group);
            groups.push(group);
        }
        group.entries.push(entry);
    });
    return groups.reverse();
};

setup.Debug.formatRecordedAt = function (group) {
    const copy = setup.Debug.copy();
    const parts = [];
    if (Number.isFinite(Number(group.day)) && Number.isFinite(Number(group.hour)) && Number.isFinite(Number(group.minute))) {
        const hour = String(Number(group.hour) || 0).padStart(2, "0");
        const minute = String(Number(group.minute) || 0).padStart(2, "0");
        parts.push(`${copy.dayTime}: ${setup.t("ui.game.day", { day: group.day })}, ${hour}:${minute}`);
    }
    if (group.location) parts.push(`${copy.location}: ${group.location}`);
    if (group.difficulty) parts.push(`${copy.difficulty}: ${group.difficulty}`);
    return parts.join(" · ");
};

setup.Debug.renderConsoleContent = function (content) {
    const copy = setup.Debug.copy();
    content.innerHTML = "";

    const intro = document.createElement("p");
    intro.className = "debug-console-intro";
    intro.textContent = copy.consoleIntro;
    content.appendChild(intro);

    const filterNote = document.createElement("p");
    filterNote.className = "debug-console-filter-note";
    filterNote.textContent = copy.consoleFilterNote;
    content.appendChild(filterNote);

    const toolbar = document.createElement("div");
    toolbar.className = "debug-console-toolbar";
    const count = document.createElement("span");
    count.textContent = `${setup.Debug._history.length} ${copy.entries}`;
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "debug-console-clear";
    clear.textContent = copy.clearHistory;
    clear.disabled = setup.Debug._history.length === 0;
    clear.setAttribute("data-debug-ignore", "true");
    clear.addEventListener("click", () => {
        setup.Debug.clearHistory();
        setup.Debug.renderConsoleContent(content);
    });
    toolbar.append(count, clear);
    content.appendChild(toolbar);

    const groups = setup.Debug.groupHistory();
    if (!groups.length) {
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = copy.historyCleared;
        content.appendChild(empty);
        return;
    }

    const history = document.createElement("div");
    history.className = "debug-console-history";
    groups.forEach(group => {
        const section = document.createElement("section");
        section.className = "debug-console-action";

        const header = document.createElement("header");
        header.className = "debug-console-action-header";
        const title = document.createElement("h3");
        title.textContent = group.action;
        const meta = document.createElement("div");
        meta.className = "debug-console-action-meta";
        meta.textContent = setup.Debug.formatRecordedAt(group);
        header.append(title, meta);
        section.appendChild(header);

        group.entries.forEach(entry => section.appendChild(setup.Debug.renderEntry(entry)));
        history.appendChild(section);
    });
    content.appendChild(history);
};

setup.Debug.openConsole = function () {
    if (!setup.Debug.enabled() || !setup.GameModal || typeof setup.GameModal.open !== "function") return;
    setup.GameModal.open(setup.Debug.copy().consoleTitle, content => {
        setup.Debug.renderConsoleContent(content);
    }, "debug-console-modal");
};

setup.Debug.renderToolButton = function (container, label, handler, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className || "debug-tools-button";
    button.setAttribute("data-debug-ignore", "true");
    button.textContent = label;
    button.addEventListener("click", handler);
    container.appendChild(button);
    return button;
};

setup.Debug.exitBurnerFallEnding = function () {
    if (typeof Engine !== "undefined" && Engine && typeof Engine.restart === "function") {
        Engine.restart();
    }
};

setup.Debug.openBurnerFallTest = function () {
    if (!setup.Debug.enabled() || !setup.GameModal || typeof setup.GameModal.open !== "function") return null;
    setup.GameModal.open(setup.t("expedition.burnerFall.title"), content => {
        const note = document.createElement("p");
        note.className = "debug-burner-preview-note";
        note.textContent = setup.Debug.copy().burnerPreviewNote;
        content.appendChild(note);
        const story = document.createElement("div");
        story.className = "story-text-block";
        ["p1", "p2", "p3", "p4", "p5"].forEach(id => {
            const paragraph = document.createElement("div");
            if (id === "p5") paragraph.className = "burner-fall-final";
            paragraph.textContent = setup.t(`expedition.burnerFall.${id}`);
            story.appendChild(paragraph);
        });
        content.appendChild(story);

        const actions = document.createElement("div");
        actions.className = "passage-actions";
        setup.Debug.renderToolButton(actions, setup.t("expedition.burnerFall.quit"), () => setup.GameModal.close(), "debug-tools-button burner-fall-quit");
        content.appendChild(actions);
    }, "debug-burner-fall-modal burner-fall-screen", setup.Debug.exitBurnerFallEnding);
    return true;
};


setup.Debug._encounterSceneAdapters = setup.Debug._encounterSceneAdapters || {};
setup.Debug.clampSexTestMeter = setup.IntimacyCore.clampMeter;
setup.Debug.clampSexTestTension = setup.IntimacyCore.clampTension;
setup.Debug.sexTestProfiles = setup.IntimacyCore.profiles;
setup.Debug.pickSexTestProfile = setup.IntimacyCore.pickProfile;
setup.Debug.sexTestChoices = setup.IntimacyCore.choices;
setup.Debug.sexTestMoveTensionTowardCalm = setup.IntimacyCore.moveTensionTowardCalm;
setup.Debug.sexTestFeedbackFor = setup.IntimacyCore.feedbackFor;
setup.Debug._encounterSceneAdapters.createSexState = setup.IntimacyCore.createState;
setup.Debug._encounterSceneAdapters.applySexChoice = setup.IntimacyCore.applyChoice;

setup.Debug.sexTestTensionStatus = function (value, copy) {
    const tension = setup.Debug.clampSexTestTension(value);
    const states = copy.sexTestTensionStates || {};
    if (tension <= -61) return states.rage || "Rage";
    if (tension <= -21) return states.irritated || "Irritated";
    if (tension >= 61) return states.panicked || "Panicked";
    if (tension >= 21) return states.stressed || "Stressed";
    return states.calm || "Calm";
};

setup.Debug.renderSexTestMeter = function (container, label, value, className) {
    const row = document.createElement("div");
    row.className = `debug-sex-meter ${className || ""}`.trim();
    const header = document.createElement("div");
    header.className = "debug-sex-meter-header";
    const name = document.createElement("span");
    name.textContent = label;
    const number = document.createElement("span");
    number.textContent = `${setup.Debug.clampSexTestMeter(value)}/100`;
    header.append(name, number);
    const track = document.createElement("div");
    track.className = "debug-sex-meter-track";
    const fill = document.createElement("div");
    fill.className = "debug-sex-meter-fill";
    fill.style.width = `${setup.Debug.clampSexTestMeter(value)}%`;
    track.appendChild(fill);
    row.append(header, track);
    container.appendChild(row);
};

setup.Debug.renderSexTestTensionMeter = function (container, value, copy) {
    const tension = setup.Debug.clampSexTestTension(value);
    const row = document.createElement("div");
    row.className = "debug-sex-meter tension";
    const header = document.createElement("div");
    header.className = "debug-sex-meter-header";
    const name = document.createElement("span");
    name.textContent = copy.sexTestTension || "Tension";
    const status = document.createElement("span");
    status.textContent = setup.Debug.sexTestTensionStatus(tension, copy);
    header.append(name, status);
    const track = document.createElement("div");
    track.className = "debug-sex-tension-track";
    const center = document.createElement("div");
    center.className = "debug-sex-tension-center";
    const fill = document.createElement("div");
    fill.className = `debug-sex-tension-fill ${tension < 0 ? "rage" : "stress"}`;
    fill.style.width = `${Math.abs(tension) / 2}%`;
    fill.style.left = tension < 0 ? `${50 - Math.abs(tension) / 2}%` : "50%";
    track.append(center, fill);
    row.append(header, track);
    container.appendChild(row);
};

setup.Debug.renderSexTestVisual = function (container) {
    const visual = document.createElement("div");
    visual.className = "debug-sex-visual";
    visual.setAttribute("aria-label", "Dark room with indistinct shadows");
    visual.style.backgroundImage = 'linear-gradient(180deg, rgba(8, 6, 5, 0.08), rgba(3, 2, 2, 0.22)), url("assets/erotics/backgrounds/shadow_room_01.webp")';
    container.appendChild(visual);
};

setup.Debug.sexTestEndingText = function (state, copy) {
    const endings = copy.sexTestEndings || {};
    return endings[state.ending] || copy.sexTestStopped || "";
};

setup.Debug._encounterSceneAdapters.renderSex = function (content, state) {
    const copy = setup.Debug.copy();
    content.innerHTML = "";

    const note = document.createElement("p");
    note.className = "debug-sex-note";
    note.textContent = copy.sexTestNote;
    content.appendChild(note);

    const layout = document.createElement("div");
    layout.className = "debug-sex-layout";

    const narrative = document.createElement("section");
    narrative.className = "debug-sex-narrative";
    const heading = document.createElement("h3");
    heading.textContent = copy.sexTestTitle;
    narrative.appendChild(heading);
    if (state.round === 0) {
        [copy.sexTestIntro1, copy.sexTestIntro2].forEach(text => {
            const paragraph = document.createElement("p");
            paragraph.textContent = text;
            narrative.appendChild(paragraph);
        });
    }

    const stageText = (copy.intimacyStages && copy.intimacyStages[state.stage]) || (copy.sexTestStages && copy.sexTestStages[state.stage]);
    if (!state.ended && stageText) {
        const paragraph = document.createElement("p");
        paragraph.className = "debug-sex-stage-text";
        paragraph.textContent = stageText;
        narrative.appendChild(paragraph);
    }

    if (state.feedbackKey) {
        const feedback = document.createElement("div");
        feedback.className = "debug-sex-feedback";
        const feedbackCopy = copy.intimacyFeedback || {};
        feedback.textContent = feedbackCopy[state.feedbackKey] || (copy.sexTestFeedback && copy.sexTestFeedback[state.feedbackKey]) || "";
        if (feedback.textContent) narrative.appendChild(feedback);
    }

    if (!state.ended) {
        const prompt = document.createElement("p");
        prompt.className = "debug-sex-prompt";
        prompt.textContent = copy.sexTestPrompt;
        narrative.appendChild(prompt);
        const choices = document.createElement("div");
        choices.className = "debug-sex-choices";
        setup.Debug.sexTestChoices(state.stage).forEach((choice, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "debug-sex-choice";
            button.setAttribute("data-debug-ignore", "true");
            const label = document.createElement("span");
            label.className = "debug-sex-choice-label";
            const actionCopy = copy.intimacyActions || {};
            label.textContent = `${index + 1}. ${actionCopy[choice.label] || (copy.sexTestActions && copy.sexTestActions[choice.label]) || choice.label}`;
            button.appendChild(label);
            button.addEventListener("click", () => {
                setup.Debug.applySexTestChoice(state, choice.id);
                setup.Debug.renderSexTestContent(content, state);
            });
            choices.appendChild(button);
        });
        narrative.appendChild(choices);
    } else {
        const ending = document.createElement("div");
        ending.className = `debug-sex-ending debug-sex-ending-${state.ending}`;
        const title = document.createElement("strong");
        title.textContent = copy.sexTestEnded;
        const body = document.createElement("p");
        body.textContent = setup.Debug.sexTestEndingText(state, copy);
        const reveal = document.createElement("p");
        reveal.className = "debug-sex-profile-reveal";
        const profileLabels = copy.sexTestProfiles || {};
        reveal.textContent = String(copy.sexTestProfileReveal || "Profile: {profile}").replace("{profile}", profileLabels[state.profileId] || state.profileId);
        ending.append(title, body, reveal);
        narrative.appendChild(ending);
    }

    const side = document.createElement("aside");
    side.className = "debug-sex-side";
    setup.Debug.renderSexTestVisual(side);
    const meters = document.createElement("div");
    meters.className = "debug-sex-meters";
    const partner = document.createElement("div");
    partner.className = "debug-sex-partner";
    partner.textContent = copy.sexTestPartner;
    meters.appendChild(partner);
    setup.Debug.renderSexTestTensionMeter(meters, state.tension, copy);
    setup.Debug.renderSexTestMeter(meters, copy.sexTestPleasure, state.pleasure, "pleasure");
    setup.Debug.renderSexTestMeter(meters, copy.sexTestArousal || "Arousal", state.arousal, "arousal");
    setup.Debug.renderSexTestMeter(meters, copy.sexTestPain, state.pain, "pain");
    setup.Debug.renderSexTestMeter(meters, copy.sexTestPlayerPleasure || "Your pleasure", state.playerPleasure, "player-pleasure");
    side.appendChild(meters);

    layout.append(narrative, side);
    content.appendChild(layout);

    const footer = document.createElement("div");
    footer.className = "debug-sex-footer";
    if (state.ended) {
        setup.Debug.renderToolButton(footer, copy.sexTestReset, () => {
            setup.Debug.renderSexTestContent(content, setup.Debug.createSexTestState());
        }, "debug-tools-button debug-sex-reset");
    }
    setup.Debug.renderToolButton(footer, copy.sexTestClose, () => setup.GameModal.close(), "debug-tools-button debug-sex-close");
    content.appendChild(footer);
};

setup.Debug.debugSkillValue = function (skillId) {
    if (setup.NPC && typeof setup.NPC.playerSkillValue === "function") {
        return Math.max(0, Number(setup.NPC.playerSkillValue(skillId)) || 0);
    }
    return 0;
};

setup.Debug.createAssaultProfiles = function (count) {
    const roll = (setup.RNG && typeof setup.RNG.volatileNext === "function")
        ? setup.RNG.volatileNext("debug-assault-profiles")
        : 0.5;
    if (count >= 3) {
        return roll < 0.5 ? ["leader", "brute", "hesitant"] : ["leader", "hesitant", "follower"];
    }
    return roll < 0.5 ? ["leader", "hesitant"] : ["leader", "brute"];
};

setup.Debug._encounterSceneAdapters.createAssaultState = function (forcedAttackers) {
    const count = forcedAttackers === 2 || forcedAttackers === 3
        ? forcedAttackers
        : 2 + Math.floor(((setup.RNG && typeof setup.RNG.volatileNext === "function") ? setup.RNG.volatileNext("debug-assault-count") : 0.5) * 2);
    const attackers = Math.max(2, Math.min(3, count));
    const profiles = setup.Debug.createAssaultProfiles(attackers);
    return {
        attackers,
        profiles,
        hasHesitant: profiles.includes("hesitant"),
        panic: 40,
        pain: 7,
        exhaustion: 10,
        escape: 4,
        rescue: 0,
        attackerRage: profiles.includes("brute") ? 26 : 18,
        attackerControl: profiles.includes("leader") ? 22 : 18,
        hesitantShift: 0,
        defensiveGuard: 0,
        round: 0,
        stage: "cornered",
        ended: false,
        ending: "",
        feedbackKey: "",
        lastCheck: null,
        lastChoice: ""
    };
};

setup.Debug.assaultTestChoices = function (state) {
    const stage = state && state.stage || "cornered";
    const graph = {
        cornered: [
            { id: "shoutGuard", label: "shoutGuard", category: "social", skills: [["composure", 2], ["oratory", 1]], difficulty: 13, success: { rescue: 38, panic: -6, attackerRage: 7 }, failure: { panic: 9, attackerRage: 10 }, successNext: "grabbed", failureNext: "grabbed" },
            { id: "shoulderPast", label: "shoulderPast", category: "physical", skills: [["strength", 2], ["agility", 2], ["endurance", 1]], difficulty: 17, success: { escape: 58, exhaustion: 8, attackerRage: 10 }, failure: { pain: 15, panic: 8, attackerRage: 14, exhaustion: 11 }, successNext: "opening", failureNext: "grabbed" },
            { id: "kneeStrike", label: "kneeStrike", category: "physical", skills: [["combat", 2], ["agility", 2], ["strength", 1]], difficulty: 18, success: { escape: 45, attackerRage: 30, pain: 4 }, failure: { pain: 21, attackerRage: 28, panic: 9 }, successNext: "opening", failureNext: "grabbed" },
            { id: "appealHesitant", label: "appealHesitant", category: "social", targetsHesitant: true, skills: [["instinct", 1], ["empathy", 2], ["composure", 1]], difficulty: 15, success: { rescue: 14, attackerControl: -10, hesitantShift: 30, panic: -7 }, failure: { attackerControl: 10, panic: 7, hesitantShift: -8 }, successNext: "grabbed", failureNext: "grabbed" },
            { id: "backToWall", label: "backToWall", automatic: true, category: "defense", effect: { panic: -8, escape: 10, attackerControl: 5, defensiveGuard: 10 }, next: "grabbed" }
        ],
        grabbed: [
            { id: "headbutt", label: "headbutt", category: "physical", skills: [["combat", 2], ["strength", 2], ["endurance", 1]], difficulty: 18, success: { escape: 38, attackerRage: 30, pain: 6 }, failure: { pain: 22, exhaustion: 10, attackerRage: 26 }, successNext: "opening", failureNext: "grounded" },
            { id: "biteHand", label: "biteHand", category: "physical", skills: [["willpower", 2], ["combat", 1], ["strength", 1]], difficulty: 17, success: { escape: 30, attackerRage: 32, pain: 4 }, failure: { pain: 20, attackerRage: 28, attackerControl: 10 }, successNext: "opening", failureNext: "grounded" },
            { id: "dropWeight", label: "dropWeight", category: "physical", skills: [["strength", 1], ["endurance", 2], ["agility", 2]], difficulty: 16, success: { escape: 24, attackerControl: -8, exhaustion: 8 }, failure: { pain: 14, exhaustion: 14, attackerControl: 8 }, successNext: "grounded", failureNext: "grounded" },
            { id: "screamFire", label: "screamFire", category: "social", skills: [["composure", 2], ["oratory", 2]], difficulty: 15, success: { rescue: 42, panic: -4, attackerRage: 9 }, failure: { panic: 10, attackerRage: 13 }, successNext: "grounded", failureNext: "grounded" },
            { id: "fakeCompliance", label: "fakeCompliance", category: "cunning", skills: [["instinct", 2], ["willpower", 2], ["persuasion", 1]], difficulty: 15, success: { panic: -9, escape: 25, attackerControl: 5 }, failure: { panic: 5, attackerControl: 18, escape: -5 }, successNext: "opening", failureNext: "grounded" }
        ],
        grounded: [
            { id: "protectHead", label: "protectHead", automatic: true, category: "defense", effect: { panic: -6, exhaustion: 2, defensiveGuard: 20, attackerControl: 7 }, next: "isolated" },
            { id: "kickFromGround", label: "kickFromGround", category: "physical", skills: [["combat", 2], ["agility", 2], ["strength", 1]], difficulty: 19, success: { escape: 36, attackerRage: 32, pain: 6 }, failure: { pain: 23, exhaustion: 12, attackerRage: 27 }, successNext: "opening", failureNext: "isolated" },
            { id: "grabDebris", label: "grabDebris", category: "cunning", skills: [["observation", 2], ["agility", 2], ["combat", 1]], difficulty: 17, success: { escape: 30, attackerControl: -10, attackerRage: 16 }, failure: { pain: 16, exhaustion: 8, attackerControl: 8 }, successNext: "opening", failureNext: "isolated" },
            { id: "appealHesitant", label: "appealHesitant", category: "social", targetsHesitant: true, skills: [["instinct", 1], ["empathy", 2], ["composure", 2]], difficulty: 16, success: { rescue: 22, attackerControl: -12, hesitantShift: 36, panic: -8 }, failure: { attackerRage: 12, attackerControl: 8, panic: 8 }, successNext: "isolated", failureNext: "isolated" },
            { id: "conserveStrength", label: "conserveStrength", automatic: true, category: "defense", effect: { panic: -8, exhaustion: -8, attackerControl: 14, defensiveGuard: 8 }, next: "isolated" }
        ],
        isolated: [
            { id: "slamFrame", label: "slamFrame", category: "physical", skills: [["strength", 2], ["combat", 1], ["endurance", 2]], difficulty: 19, success: { escape: 42, attackerRage: 28, pain: 7 }, failure: { pain: 24, attackerRage: 26, exhaustion: 12 }, successNext: "opening", failureNext: "assault" },
            { id: "playDead", label: "playDead", category: "cunning", skills: [["willpower", 2], ["instinct", 2], ["persuasion", 1]], difficulty: 17, success: { escape: 28, attackerControl: -10, panic: -7 }, failure: { attackerControl: 20, panic: 9 }, successNext: "opening", failureNext: "assault" },
            { id: "turnThemAgainst", label: "turnThemAgainst", category: "social", targetsHesitant: true, skills: [["empathy", 2], ["oratory", 1], ["instinct", 2]], difficulty: 18, success: { rescue: 18, escape: 20, attackerControl: -16, hesitantShift: 30 }, failure: { attackerRage: 18, panic: 8 }, successNext: "opening", failureNext: "assault" },
            { id: "struggle", label: "struggle", category: "physical", skills: [["strength", 2], ["combat", 2], ["endurance", 1]], difficulty: 20, success: { escape: 34, attackerRage: 22, pain: 7 }, failure: { pain: 22, exhaustion: 13, attackerRage: 22, panic: 9 }, successNext: "opening", failureNext: "assault" },
            { id: "submit", label: "submit", automatic: true, category: "defense", effect: { panic: -10, pain: 2, exhaustion: -4, attackerControl: 20, escape: -8, defensiveGuard: 8 }, next: "assault" }
        ],
        assault: [
            { id: "twistFree", label: "twistFree", category: "physical", skills: [["agility", 2], ["strength", 2], ["combat", 1], ["endurance", 1]], difficulty: 20, success: { escape: 38, attackerRage: 22, pain: 7 }, failure: { pain: 22, exhaustion: 13, attackerRage: 20 }, successNext: "opening", failureNext: "assault" },
            { id: "screamFire", label: "screamFire", category: "social", skills: [["composure", 2], ["oratory", 2], ["endurance", 1]], difficulty: 17, success: { rescue: 38, panic: -4, attackerRage: 9 }, failure: { panic: 11, attackerRage: 12 }, successNext: "assault", failureNext: "assault" },
            { id: "waitOpening", label: "waitOpening", category: "cunning", skills: [["instinct", 2], ["willpower", 2], ["agility", 1]], difficulty: 17, success: { escape: 31, panic: -7, attackerControl: -10 }, failure: { panic: 7, exhaustion: 6 }, successNext: "opening", failureNext: "assault" },
            { id: "appealHesitant", label: "appealHesitant", category: "social", targetsHesitant: true, skills: [["empathy", 2], ["composure", 2], ["instinct", 1]], difficulty: 17, success: { rescue: 30, attackerControl: -13, hesitantShift: 35, panic: -8 }, failure: { attackerControl: 10, panic: 8 }, successNext: "assault", failureNext: "assault" },
            { id: "submit", label: "submit", automatic: true, category: "defense", effect: { panic: -9, pain: 3, exhaustion: -4, attackerControl: 21, escape: -7, defensiveGuard: 7 }, next: "assault" }
        ],
        opening: [
            { id: "run", label: "run", category: "physical", skills: [["agility", 2], ["endurance", 2], ["willpower", 1]], difficulty: 15, success: { escape: 70, exhaustion: 12 }, failure: { pain: 17, escape: -16, attackerRage: 20, exhaustion: 13 }, successNext: "opening", failureNext: "assault" },
            { id: "strikeAndRun", label: "strikeAndRun", category: "physical", skills: [["combat", 2], ["agility", 2], ["strength", 1]], difficulty: 18, success: { escape: 76, attackerRage: 24, exhaustion: 11 }, failure: { pain: 22, escape: -18, attackerRage: 28 }, successNext: "opening", failureNext: "assault" },
            { id: "slamDoor", label: "slamDoor", category: "cunning", skills: [["agility", 2], ["strength", 1], ["observation", 1]], difficulty: 15, success: { escape: 64, attackerControl: -16 }, failure: { pain: 15, escape: -12, attackerRage: 16 }, successNext: "opening", failureNext: "assault" },
            { id: "shoutGuard", label: "shoutGuard", category: "social", skills: [["composure", 2], ["oratory", 1]], difficulty: 14, success: { rescue: 44, escape: 12 }, failure: { attackerRage: 12, panic: 7 }, successNext: "opening", failureNext: "opening" }
        ]
    };
    return graph[stage] || graph.assault;
};

setup.Debug._encounterSceneAdapters.assaultCheck = function (state, choice, forcedRoll) {
    if (choice.automatic) return { success: true, roll: null, score: null, target: null };
    const skillScore = (choice.skills || []).reduce((sum, [skillId, weight]) => sum + setup.Debug.debugSkillValue(skillId) * weight, 0);
    const roll = Number.isFinite(Number(forcedRoll))
        ? Number(forcedRoll)
        : 1 + Math.floor(((setup.RNG && typeof setup.RNG.volatileNext === "function") ? setup.RNG.volatileNext("debug-assault-check") : 0.5) * 10);
    let pressure = Math.floor((Number(state.attackerRage) || 0) / 28)
        + Math.floor((Number(state.attackerControl) || 0) / 32)
        + Math.max(0, Number(state.attackers) - 2) * 2;
    if (choice.targetsHesitant && state.hasHesitant) pressure -= 3;
    if (choice.category === "physical") pressure += Math.floor((Number(state.exhaustion) || 0) / 35);
    if (Number(state.panic) >= 80) pressure += 2;
    const target = Math.max(6, (Number(choice.difficulty) || 0) + pressure);
    const score = skillScore + roll;
    return { success: score >= target, roll, score, target };
};

setup.Debug._encounterSceneAdapters.assaultEffects = function (state, effects) {
    const values = effects || {};
    state.panic = setup.Debug.clampSexTestMeter(state.panic + (Number(values.panic) || 0));
    state.pain = setup.Debug.clampSexTestMeter(state.pain + (Number(values.pain) || 0));
    state.exhaustion = setup.Debug.clampSexTestMeter(state.exhaustion + (Number(values.exhaustion) || 0));
    state.escape = setup.Debug.clampSexTestMeter(state.escape + (Number(values.escape) || 0));
    state.rescue = setup.Debug.clampSexTestMeter(state.rescue + (Number(values.rescue) || 0));
    state.attackerRage = setup.Debug.clampSexTestMeter(state.attackerRage + (Number(values.attackerRage) || 0));
    state.attackerControl = setup.Debug.clampSexTestMeter(state.attackerControl + (Number(values.attackerControl) || 0));
    state.hesitantShift = Math.max(-100, Math.min(100, state.hesitantShift + (Number(values.hesitantShift) || 0)));
    state.defensiveGuard = Math.max(0, Math.min(30, state.defensiveGuard + (Number(values.defensiveGuard) || 0)));
};

setup.Debug._encounterSceneAdapters.applyAssaultChoice = function (state, choiceId, forcedRoll) {
    if (!state || state.ended) return state;
    const choice = setup.Debug.assaultTestChoices(state).find(item => item.id === choiceId);
    if (!choice) return state;
    state.lastChoice = choice.id;

    if (choice.automatic) {
        setup.Debug.applyAssaultEffects(state, choice.effect);
        state.lastCheck = { automatic: true };
        state.feedbackKey = choice.id;
    } else {
        const result = setup.Debug.assaultCheck(state, choice, forcedRoll);
        state.lastCheck = result;
        setup.Debug.applyAssaultEffects(state, result.success ? choice.success : choice.failure);
        state.feedbackKey = `${choice.id}${result.success ? "Success" : "Failure"}`;
        state.stage = result.success ? (choice.successNext || choice.next || state.stage) : (choice.failureNext || choice.next || state.stage);
    }

    if (choice.automatic) state.stage = choice.next || state.stage;
    state.round += 1;

    if (!state.ended && state.escape < 100 && state.rescue < 100) {
        const stagePain = { cornered: 0, grabbed: 3, grounded: 6, isolated: 6, assault: 8, opening: 2 }[state.stage] || 4;
        const ragePain = Math.floor(state.attackerRage / 35) * 2;
        const guard = Math.min(stagePain + ragePain, state.defensiveGuard || 0);
        const control = Math.floor(state.attackerControl / 35);
        setup.Debug.applyAssaultEffects(state, {
            pain: Math.max(0, stagePain + ragePain - guard),
            panic: Math.max(1, 2 + control + (state.attackerRage >= 75 ? 2 : 0)),
            exhaustion: Math.max(1, state.attackers + control)
        });
        state.defensiveGuard = Math.max(0, (state.defensiveGuard || 0) - 10);
    }

    if (state.hasHesitant && state.hesitantShift >= 65) {
        state.rescue = setup.Debug.clampSexTestMeter(state.rescue + 45);
        state.attackerControl = setup.Debug.clampSexTestMeter(state.attackerControl - 20);
        state.feedbackKey = "hesitantBreaks";
        state.hesitantShift = 35;
    }

    if (state.escape >= 100) {
        state.ended = true;
        state.ending = "escaped";
    } else if (state.rescue >= 100) {
        state.ended = true;
        state.ending = "rescued";
    } else if (state.pain >= 100 || state.exhaustion >= 100) {
        state.ended = true;
        state.ending = "collapsed";
    } else if (state.round >= 10) {
        state.ended = true;
        state.ending = "survived";
    } else if (state.escape >= 58 && state.stage !== "opening") {
        state.stage = "opening";
    }
    return state;
};

setup.Debug.assaultStageNarrative = function (state, copy) {
    const stages = copy.assaultStages || {};
    const extras = copy.assaultEscalation || {};
    const parts = [];
    if (stages[state.stage]) parts.push(stages[state.stage]);
    if (state.round === 0 && copy.assaultProfileTexts) {
        const profiles = state.profiles || [];
        profiles.forEach(profile => {
            if (copy.assaultProfileTexts[profile]) parts.push(copy.assaultProfileTexts[profile]);
        });
    }
    if (state.attackerRage >= 75 && extras.rage) parts.push(extras.rage);
    if (state.panic >= 80 && extras.panic) parts.push(extras.panic);
    if (state.exhaustion >= 78 && extras.exhaustion) parts.push(extras.exhaustion);
    if (state.hasHesitant && state.hesitantShift >= 35 && extras.hesitant) parts.push(extras.hesitant);
    return parts.join("\n\n");
};

setup.Debug.renderAssaultVisual = function (container, state) {
    const visual = document.createElement("div");
    visual.className = "debug-assault-visual";
    visual.setAttribute("aria-label", "Dark corridor with indistinct threatening silhouettes");
    for (let index = 0; index < state.attackers; index += 1) {
        const silhouette = document.createElement("div");
        silhouette.className = `debug-assault-shadow debug-assault-shadow-${index + 1}`;
        visual.appendChild(silhouette);
    }
    container.appendChild(visual);
};

setup.Debug.assaultEndingText = function (state, copy) {
    const endings = copy.assaultEndings || {};
    return endings[state.ending] || "";
};

setup.Debug._encounterSceneAdapters.renderAssault = function (content, state) {
    const copy = setup.Debug.copy();
    content.innerHTML = "";

    const note = document.createElement("p");
    note.className = "debug-assault-note";
    note.textContent = copy.assaultTestNote;
    content.appendChild(note);

    const layout = document.createElement("div");
    layout.className = "debug-sex-layout debug-assault-layout";
    const narrative = document.createElement("section");
    narrative.className = "debug-sex-narrative debug-assault-narrative";
    const heading = document.createElement("h3");
    heading.textContent = copy.assaultTestTitle;
    narrative.appendChild(heading);

    if (state.round === 0) {
        const intro = document.createElement("p");
        intro.textContent = String(copy.assaultIntro || "{count} adults surround you.").replace("{count}", String(state.attackers));
        narrative.appendChild(intro);
    }

    if (!state.ended) {
        const stageText = setup.Debug.assaultStageNarrative(state, copy);
        if (stageText) {
            const stage = document.createElement("p");
            stage.className = "debug-sex-stage-text debug-assault-stage-text";
            stage.textContent = stageText;
            narrative.appendChild(stage);
        }
    }

    if (state.feedbackKey) {
        const feedback = document.createElement("div");
        feedback.className = "debug-sex-feedback debug-assault-feedback";
        const feedbackCopy = copy.assaultFeedback || {};
        feedback.textContent = feedbackCopy[state.feedbackKey] || feedbackCopy.generic || "";
        if (feedback.textContent) narrative.appendChild(feedback);
    }

    if (!state.ended) {
        const prompt = document.createElement("p");
        prompt.className = "debug-sex-prompt";
        prompt.textContent = copy.assaultPrompt;
        narrative.appendChild(prompt);
        const choices = document.createElement("div");
        choices.className = "debug-sex-choices debug-assault-choices";
        setup.Debug.assaultTestChoices(state).forEach((choice, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "debug-sex-choice debug-assault-choice";
            button.setAttribute("data-debug-ignore", "true");
            const label = document.createElement("span");
            label.className = "debug-sex-choice-label";
            const actions = copy.assaultActions || {};
            label.textContent = `${index + 1}. ${actions[choice.label] || choice.label}`;
            button.appendChild(label);
            button.addEventListener("click", () => {
                setup.Debug.applyAssaultTestChoice(state, choice.id);
                setup.Debug.renderAssaultTestContent(content, state);
            });
            choices.appendChild(button);
        });
        narrative.appendChild(choices);
    } else {
        const ending = document.createElement("div");
        ending.className = `debug-sex-ending debug-assault-ending debug-assault-ending-${state.ending}`;
        const title = document.createElement("strong");
        title.textContent = copy.assaultEnded;
        const body = document.createElement("p");
        body.textContent = setup.Debug.assaultEndingText(state, copy);
        ending.append(title, body);
        narrative.appendChild(ending);
    }

    const side = document.createElement("aside");
    side.className = "debug-sex-side debug-assault-side";
    setup.Debug.renderAssaultVisual(side, state);
    const meters = document.createElement("div");
    meters.className = "debug-sex-meters debug-assault-meters";
    setup.Debug.renderSexTestMeter(meters, copy.assaultPanic, state.panic, "assault-panic");
    setup.Debug.renderSexTestMeter(meters, copy.assaultPain, state.pain, "assault-pain");
    setup.Debug.renderSexTestMeter(meters, copy.assaultExhaustion, state.exhaustion, "assault-exhaustion");
    setup.Debug.renderSexTestMeter(meters, copy.assaultEscape, state.escape, "assault-escape");
    side.appendChild(meters);

    layout.append(narrative, side);
    content.appendChild(layout);

    const footer = document.createElement("div");
    footer.className = "debug-sex-footer";
    if (state.ended) {
        setup.Debug.renderToolButton(footer, copy.assaultReset, () => {
            setup.Debug.renderAssaultTestContent(content, setup.Debug.createAssaultTestState());
        }, "debug-tools-button debug-assault-reset");
    }
    setup.Debug.renderToolButton(footer, copy.assaultClose, () => setup.GameModal.close(), "debug-tools-button debug-assault-close");
    content.appendChild(footer);
};

setup.Debug.ensureInteractiveEncounterDefinitions = function () {
    if (setup.Debug._interactiveEncounterDefinitionsReady) return true;
    if (!setup.InteractiveEncounter) return false;
    const adapters = setup.Debug._encounterSceneAdapters;

    setup.InteractiveEncounter.register({
        id: "debug.intimacy.lysa",
        mode: "debug",
        rngKey: "debug-intimacy",
        initialStage: "opening",
        meters: {
            tension: { min: -100, max: 100 },
            pleasure: { min: 0, max: 100 },
            arousal: { min: 0, max: 100 },
            pain: { min: 0, max: 100 },
            playerPleasure: { min: 0, max: 100 }
        },
        createState(options) {
            return adapters.createSexState(options && options.forcedProfile);
        },
        actions(state) {
            return setup.Debug.sexTestChoices(state && state.stage || "opening");
        },
        resolveAction(state, action) {
            adapters.applySexChoice(state, action.id);
            return state.lastCheck || { automatic: true, success: true };
        },
        render(content, state) {
            return adapters.renderSex(content, state);
        },
        ui: {
            title() {
                return setup.Debug.copy().sexTestTitle;
            },
            modalClass: "debug-sex-test-modal"
        }
    });

    setup.InteractiveEncounter.register({
        id: "debug.assault.survival",
        mode: "debug",
        rngKey: "debug-assault-check",
        initialStage: "cornered",
        meters: {
            panic: { min: 0, max: 100 },
            pain: { min: 0, max: 100 },
            exhaustion: { min: 0, max: 100 },
            escape: { min: 0, max: 100 },
            rescue: { min: 0, max: 100 },
            attackerRage: { min: 0, max: 100 },
            attackerControl: { min: 0, max: 100 },
            hesitantShift: { min: -100, max: 100 },
            defensiveGuard: { min: 0, max: 30 }
        },
        createState(options) {
            return adapters.createAssaultState(options && options.forcedAttackers);
        },
        actions(state) {
            return setup.Debug.assaultTestChoices(state);
        },
        skillResolver(skillId) {
            return setup.Debug.debugSkillValue(skillId);
        },
        adjustDifficulty(base, state, action) {
            let pressure = Math.floor((Number(state.attackerRage) || 0) / 28)
                + Math.floor((Number(state.attackerControl) || 0) / 32)
                + Math.max(0, Number(state.attackers) - 2) * 2;
            if (action.targetsHesitant && state.hasHesitant) pressure -= 3;
            if (action.category === "physical") pressure += Math.floor((Number(state.exhaustion) || 0) / 35);
            if (Number(state.panic) >= 80) pressure += 2;
            return Math.max(6, Number(base) + pressure);
        },
        resolveAction(state, action, options) {
            adapters.applyAssaultChoice(state, action.id, options && options.forcedRoll);
            return state.lastCheck || { automatic: true, success: true };
        },
        render(content, state) {
            return adapters.renderAssault(content, state);
        },
        ui: {
            title() {
                return setup.Debug.copy().assaultTestTitle;
            },
            modalClass: "debug-assault-test-modal"
        }
    });

    setup.Debug._interactiveEncounterDefinitionsReady = true;
    return true;
};

setup.Debug.createSexTestState = function (forcedProfile) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.createSexState(forcedProfile);
    return setup.InteractiveEncounter.create("debug.intimacy.lysa", { forcedProfile, mode: "debug" });
};

setup.Debug.applySexTestChoice = function (state, choiceId) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.applySexChoice(state, choiceId);
    return setup.InteractiveEncounter.apply("debug.intimacy.lysa", state, choiceId, { skipRoundIncrement: true });
};

setup.Debug.renderSexTestContent = function (content, state) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.renderSex(content, state);
    return setup.InteractiveEncounter.render(content, "debug.intimacy.lysa", state);
};

setup.Debug.openSexTest = function () {
    if (!setup.Debug.enabled() || !setup.Debug.ensureInteractiveEncounterDefinitions()) return null;
    return Boolean(setup.InteractiveEncounter.open("debug.intimacy.lysa", { mode: "debug" }));
};

setup.Debug.assaultCheck = function (state, choice, forcedRoll) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.assaultCheck(state, choice, forcedRoll);
    const definition = setup.InteractiveEncounter.get("debug.assault.survival");
    return setup.InteractiveEncounter.resolveCheck(definition, state, choice, { forcedRoll });
};

setup.Debug.applyAssaultEffects = function (state, effects) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.assaultEffects(state, effects);
    return setup.InteractiveEncounter.applyEffects("debug.assault.survival", state, effects);
};

setup.Debug.createAssaultTestState = function (forcedAttackers) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.createAssaultState(forcedAttackers);
    return setup.InteractiveEncounter.create("debug.assault.survival", { forcedAttackers, mode: "debug" });
};

setup.Debug.applyAssaultTestChoice = function (state, choiceId, forcedRoll) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.applyAssaultChoice(state, choiceId, forcedRoll);
    return setup.InteractiveEncounter.apply("debug.assault.survival", state, choiceId, { forcedRoll, skipRoundIncrement: true });
};

setup.Debug.renderAssaultTestContent = function (content, state) {
    if (!setup.Debug.ensureInteractiveEncounterDefinitions()) return setup.Debug._encounterSceneAdapters.renderAssault(content, state);
    return setup.InteractiveEncounter.render(content, "debug.assault.survival", state);
};

setup.Debug.openAssaultTest = function () {
    if (!setup.Debug.enabled() || !setup.Debug.ensureInteractiveEncounterDefinitions()) return null;
    return Boolean(setup.InteractiveEncounter.open("debug.assault.survival", { mode: "debug" }));
};

setup.Debug.openMenu = function () {
    if (!setup.Debug.enabled() || !setup.GameModal || typeof setup.GameModal.open !== "function") return null;
    const copy = setup.Debug.copy();
    setup.GameModal.open(copy.menuTitle, content => {
        const intro = document.createElement("p");
        intro.className = "debug-tools-intro";
        intro.textContent = copy.menuIntro;
        content.appendChild(intro);

        const actions = document.createElement("div");
        actions.className = "debug-tools-actions";
        setup.Debug.renderToolButton(actions, copy.consoleButton, setup.Debug.openConsole);
        setup.Debug.renderToolButton(actions, copy.testFightButton, () => {
            if (setup.FightMinigame && typeof setup.FightMinigame.startTestFight === "function") {
                setup.FightMinigame.startTestFight();
            }
        });
        setup.Debug.renderToolButton(actions, copy.testBurnerFallButton, setup.Debug.openBurnerFallTest);
        setup.Debug.renderToolButton(actions, copy.testSexButton, setup.Debug.openSexTest);
        setup.Debug.renderToolButton(actions, copy.testAssaultButton, setup.Debug.openAssaultTest);
        content.appendChild(actions);
    }, "debug-tools-modal");
    return true;
};

setup.Debug.setRelationExtreme = function (person, direction) {
    if (!setup.Debug.enabled() || !person) return null;
    const relation = setup.SocialActions && typeof setup.SocialActions.ensureRelation === "function"
        ? setup.SocialActions.ensureRelation(person)
        : (person.playerRelation || (person.playerRelation = {}));
    const maximize = direction === "max";
    relation.familiarity = 100;
    relation.affinity = maximize ? 100 : -100;
    relation.trust = maximize ? 100 : -100;
    relation.respect = maximize ? 100 : -100;
    relation.fear = 0;
    relation.resentment = maximize ? 0 : 100;
    const directName = [person.firstName, person.lastName].filter(Boolean).join(" ").trim();
    const name = directName || String(person.name || person.id || "NPC");
    return {
        text: (maximize ? setup.Debug.copy().relationMaxResult : setup.Debug.copy().relationMinResult)
            .replace("{name}", name)
    };
};

setup.Debug.renderSidebar = function (container) {
    if (!setup.Debug.enabled() || !container || typeof document === "undefined") return null;
    const wrapper = document.createElement("div");
    wrapper.className = "sidebar-debug-menu";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sidebar-debug-menu-button";
    button.setAttribute("data-debug-ignore", "true");
    button.textContent = setup.Debug.copy().menuButton;
    button.addEventListener("click", setup.Debug.openMenu);
    wrapper.appendChild(button);
    container.appendChild(wrapper);
    return wrapper;
};

setup.Debug.localizeSettingsDialog = function () {
    if (setup.DEVELOPER_TOOLS !== true || typeof document === "undefined" || typeof document.querySelector !== "function") return;
    const copy = setup.Debug.copy();
    const input = document.querySelector("#setting-control-soupirdebug")
        || document.querySelector("#setting-control-soupirDebug")
        || document.querySelector('[name="soupirDebug"]');
    if (!input) return;
    const label = document.querySelector("#setting-label-soupirdebug")
        || (input.id ? document.querySelector(`label[for="${input.id}"]`) : null);
    if (label) label.textContent = copy.settingLabel;
    const description = document.querySelector("#setting-desc-soupirdebug");
    if (description) description.textContent = copy.settingDescription;
};

setup.Debug.removeSidebarMenu = function () {
    if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
    Array.from(document.querySelectorAll(".sidebar-debug-menu")).forEach(element => {
        if (element && typeof element.remove === "function") element.remove();
    });
};


setup.Debug.onSettingChange = function () {
    if (!setup.Debug.enabled()) {
        setup.Debug.clearHistory();
        setup.Debug.clearActionLabel();
        setup.Debug.removeSidebarMenu();
        if (typeof setup.GameModal !== "undefined" && setup.GameModal && typeof setup.GameModal.close === "function") {
            const openConsole = typeof document !== "undefined" && typeof document.querySelector === "function"
                ? document.querySelector(".debug-console-modal, .debug-tools-modal, .debug-burner-fall-modal, .debug-sex-test-modal")
                : null;
            if (openConsole) setup.GameModal.close();
        }
    } else if (typeof UIBar !== "undefined" && UIBar && typeof UIBar.update === "function") {
        UIBar.update();
    }
    setup.Debug.localizeSettingsDialog();
};

if (setup.DEVELOPER_TOOLS === true && typeof Setting !== "undefined" && typeof Setting.addToggle === "function") {
    const initialCopy = setup.Debug.copy();
    Setting.addToggle("soupirDebug", {
        label: initialCopy.settingLabel,
        desc: initialCopy.settingDescription,
        default: setup.Debug.DEFAULT,
        onInit() {
            setup.Debug.localizeSettingsDialog();
        },
        onChange() {
            setup.Debug.onSettingChange();
        }
    });
}

if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("click", event => {
        if (!setup.Debug.enabled()) return;
        const origin = event && event.target;
        if (origin && origin.classList && origin.classList.contains("soupir-modal-backdrop")) {
            setup.Debug.clearActionLabel();
            return;
        }
        const actionable = origin && typeof origin.closest === "function" ? origin.closest("button, a") : null;
        if (!actionable) return;
        if (actionable.hasAttribute && actionable.hasAttribute("data-debug-ignore")) return;
        if (typeof actionable.closest === "function" && actionable.closest(".debug-console-modal, .debug-tools-modal, .debug-burner-fall-modal, .debug-sex-test-modal, .sidebar-debug-menu")) return;
        if (actionable.classList && actionable.classList.contains("soupir-modal-close")) {
            setup.Debug.clearActionLabel();
            return;
        }
        if (actionable.id === "menu-item-settings" || actionable.id === "menu-item-saves" || actionable.id === "menu-item-restart") return;
        const label = setup.Debug.cleanLabel(actionable.getAttribute("data-debug-label") || actionable.getAttribute("aria-label") || actionable.textContent || actionable.title);
        if (label && label !== "×") setup.Debug.beginAction(label);
    }, true);
}

if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("keydown", event => {
        if (setup.Debug.enabled() && event && event.key === "Escape") setup.Debug.clearActionLabel();
    }, true);
}

if (typeof $ === "function") {
    $(document).on(":dialogopened :passagedisplay", function () {
        setup.Debug.localizeSettingsDialog();
    });
}
