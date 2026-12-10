setup.InteractiveEncounter = setup.InteractiveEncounter || {};

setup.InteractiveEncounter._registry = setup.InteractiveEncounter._registry || Object.create(null);

setup.InteractiveEncounter.clamp = function (value, min = 0, max = 100) {
    const numeric = Number(value);
    const safe = Number.isFinite(numeric) ? numeric : 0;
    return Math.max(min, Math.min(max, Math.round(safe)));
};

setup.InteractiveEncounter.register = function (definition) {
    if (!definition || typeof definition !== "object") throw new Error("Interactive encounter definition is required.");
    const id = String(definition.id || "").trim();
    if (!id) throw new Error("Interactive encounter definition requires an id.");
    setup.InteractiveEncounter._registry[id] = definition;
    return definition;
};

setup.InteractiveEncounter.get = function (idOrDefinition) {
    if (idOrDefinition && typeof idOrDefinition === "object") return idOrDefinition;
    const id = String(idOrDefinition || "").trim();
    const definition = setup.InteractiveEncounter._registry[id];
    if (!definition) throw new Error(`Unknown interactive encounter: ${id || "missing"}`);
    return definition;
};

setup.InteractiveEncounter.meterRules = function (definition) {
    const meters = definition && definition.meters;
    if (!meters) return Object.create(null);
    if (Array.isArray(meters)) {
        const out = Object.create(null);
        meters.forEach(meter => {
            if (!meter || !meter.key) return;
            out[meter.key] = meter;
        });
        return out;
    }
    return meters;
};

setup.InteractiveEncounter.normalizeState = function (definition, state) {
    const rules = setup.InteractiveEncounter.meterRules(definition);
    Object.keys(rules).forEach(key => {
        const rule = rules[key] || {};
        const min = Number.isFinite(Number(rule.min)) ? Number(rule.min) : 0;
        const max = Number.isFinite(Number(rule.max)) ? Number(rule.max) : 100;
        state[key] = setup.InteractiveEncounter.clamp(state[key], min, max);
    });
    if (!Number.isFinite(Number(state.round))) state.round = 0;
    if (typeof state.stage !== "string" || !state.stage) state.stage = String(definition.initialStage || "opening");
    state.ended = Boolean(state.ended);
    if (typeof state.ending !== "string") state.ending = "";
    return state;
};

setup.InteractiveEncounter.create = function (idOrDefinition, options = {}) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    let state;
    if (typeof definition.createState === "function") {
        state = definition.createState(options, definition);
    } else if (typeof definition.initialState === "function") {
        state = definition.initialState(options, definition);
    } else {
        state = Object.assign({}, definition.initialState || {});
    }
    if (!state || typeof state !== "object") state = {};
    state.encounterId = definition.id;
    state.encounterMode = options.mode || definition.mode || "runtime";
    return setup.InteractiveEncounter.normalizeState(definition, state);
};

setup.InteractiveEncounter.actions = function (idOrDefinition, state) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    let actions = [];
    if (typeof definition.actions === "function") {
        actions = definition.actions(state, definition) || [];
    } else if (definition.stages && state) {
        const stage = definition.stages[state.stage];
        actions = typeof stage === "function" ? stage(state, definition) : stage;
        if (stage && !Array.isArray(stage) && Array.isArray(stage.actions)) actions = stage.actions;
        actions = actions || [];
    }
    return actions.filter(action => action && (!action.when || action.when(state, definition)));
};

setup.InteractiveEncounter.findAction = function (idOrDefinition, state, actionId) {
    return setup.InteractiveEncounter.actions(idOrDefinition, state).find(action => action.id === actionId) || null;
};

setup.InteractiveEncounter.applyEffects = function (idOrDefinition, state, effects) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    const rules = setup.InteractiveEncounter.meterRules(definition);
    const values = typeof effects === "function" ? effects(state, definition) : effects;
    Object.entries(values || {}).forEach(([key, delta]) => {
        const numeric = Number(delta);
        if (!Number.isFinite(numeric)) return;
        const current = Number(state[key]) || 0;
        if (rules[key]) {
            const rule = rules[key];
            const min = Number.isFinite(Number(rule.min)) ? Number(rule.min) : 0;
            const max = Number.isFinite(Number(rule.max)) ? Number(rule.max) : 100;
            state[key] = setup.InteractiveEncounter.clamp(current + numeric, min, max);
        } else {
            state[key] = current + numeric;
        }
    });
    return state;
};

setup.InteractiveEncounter.randomInt = function (definition, action, min = 1, max = 10) {
    const low = Math.ceil(Number(min) || 1);
    const high = Math.max(low, Math.floor(Number(max) || 10));
    const key = `${definition.rngKey || definition.id || "interactive-encounter"}:${action && action.id || "check"}`;
    const value = setup.RNG && typeof setup.RNG.volatileNext === "function" ? setup.RNG.volatileNext(key) : 0.5;
    return low + Math.min(high - low, Math.floor(value * (high - low + 1)));
};

setup.InteractiveEncounter.resolveCheck = function (definition, state, action, options = {}) {
    if (!action || action.automatic || !action.check && !action.skills) {
        return { automatic: true, success: true, roll: null, score: null, target: null };
    }
    const check = action.check || {};
    const weightedSkills = check.skills || action.skills || [];
    const resolver = check.skillResolver || definition.skillResolver;
    const skillScore = weightedSkills.reduce((sum, entry) => {
        const pair = Array.isArray(entry) ? entry : [entry.id, entry.weight];
        const skillId = pair[0];
        const weight = Number(pair[1]) || 0;
        const value = typeof resolver === "function" ? Number(resolver(skillId, state, action, definition)) || 0 : 0;
        return sum + value * weight;
    }, 0);
    const forcedRoll = Number(options.forcedRoll);
    const roll = Number.isFinite(forcedRoll)
        ? forcedRoll
        : setup.InteractiveEncounter.randomInt(definition, action, check.rollMin || 1, check.rollMax || 10);
    let target = Number(check.difficulty ?? action.difficulty) || 0;
    if (typeof definition.adjustDifficulty === "function") {
        target = Number(definition.adjustDifficulty(target, state, action, definition)) || target;
    }
    const minimumTarget = Number.isFinite(Number(check.minimumTarget)) ? Number(check.minimumTarget) : 0;
    target = Math.max(minimumTarget, target);
    const score = skillScore + roll;
    return { automatic: false, success: score >= target, roll, score, target };
};

setup.InteractiveEncounter.defaultResolveAction = function (definition, state, action, options = {}) {
    const result = setup.InteractiveEncounter.resolveCheck(definition, state, action, options);
    state.lastCheck = result;
    state.lastChoice = action.id;
    if (result.automatic) {
        setup.InteractiveEncounter.applyEffects(definition, state, action.effect || action.effects);
        if (action.feedbackKey) state.feedbackKey = action.feedbackKey;
        else if (typeof state.feedbackKey === "string") state.feedbackKey = action.id;
        if (action.end) {
            state.ended = true;
            state.ending = action.end;
        } else if (action.next) {
            state.stage = action.next;
        }
    } else {
        setup.InteractiveEncounter.applyEffects(definition, state, result.success ? action.success : action.failure);
        const suffix = result.success ? "Success" : "Failure";
        if (typeof state.feedbackKey === "string") state.feedbackKey = `${action.id}${suffix}`;
        const next = result.success ? (action.successNext || action.next) : (action.failureNext || action.next);
        if (next) state.stage = next;
    }
    return result;
};

setup.InteractiveEncounter.apply = function (idOrDefinition, state, actionId, options = {}) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    if (!state || state.ended) return state;
    const action = setup.InteractiveEncounter.findAction(definition, state, actionId);
    if (!action) return state;
    const result = typeof definition.resolveAction === "function"
        ? definition.resolveAction(state, action, options, definition)
        : setup.InteractiveEncounter.defaultResolveAction(definition, state, action, options);
    if (!options.skipRoundIncrement) state.round = (Number(state.round) || 0) + 1;
    if (typeof definition.afterAction === "function") definition.afterAction(state, action, result, options, definition);
    if (typeof definition.evaluateEnding === "function") definition.evaluateEnding(state, action, result, options, definition);
    setup.InteractiveEncounter.normalizeState(definition, state);
    if (state.ended && state.encounterMode !== "debug" && !state._encounterCommitted && typeof definition.commit === "function") {
        definition.commit(state, action, result, options, definition);
        state._encounterCommitted = true;
    }
    // A completed real encounter joins the shared event registry even when its
    // game-specific commit uses a separate rule engine. Debug rehearsals never
    // change the player's story or its NPC knowledge.
    if (state.ended && state.encounterMode !== "debug" && !state._eventLedgerRecorded && setup.EventLedger) {
        setup.EventLedger.emit({
            source: "interactiveEncounter", family: String(definition.id || "encounter"),
            eventId: definition.id, type: "encounterConclusion",
            outcome: state.ending || "resolved", knownTo: ["player"],
            actorIds: Array.isArray(state.actorIds) ? state.actorIds
                : [state.personId, state.npcId, state.targetId].filter(Boolean),
            truth: { ending: state.ending, lastChoice: state.lastChoice || actionId }
        });
        state._eventLedgerRecorded = true;
    }
    return state;
};

setup.InteractiveEncounter.text = function (value, state, definition) {
    if (typeof value === "function") return String(value(state, definition) ?? "");
    return String(value ?? "");
};

setup.InteractiveEncounter.renderLinearMeter = function (container, meter, value, state, definition) {
    const min = Number.isFinite(Number(meter.min)) ? Number(meter.min) : 0;
    const max = Number.isFinite(Number(meter.max)) ? Number(meter.max) : 100;
    const current = setup.InteractiveEncounter.clamp(value, min, max);
    const ratio = max > min ? (current - min) / (max - min) : 0;
    const row = document.createElement("div");
    row.className = `${meter.rowClass || "interactive-encounter-meter"} ${meter.className || ""}`.trim();
    const header = document.createElement("div");
    header.className = meter.headerClass || "interactive-encounter-meter-header";
    const name = document.createElement("span");
    name.textContent = setup.InteractiveEncounter.text(meter.label, state, definition);
    const number = document.createElement("span");
    number.textContent = typeof meter.displayValue === "function"
        ? setup.InteractiveEncounter.text(meter.displayValue(current, state, definition), state, definition)
        : `${current}/${max}`;
    header.append(name, number);
    const track = document.createElement("div");
    track.className = meter.trackClass || "interactive-encounter-meter-track";
    const fill = document.createElement("div");
    fill.className = meter.fillClass || "interactive-encounter-meter-fill";
    fill.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
    track.appendChild(fill);
    row.append(header, track);
    container.appendChild(row);
};

setup.InteractiveEncounter.renderBipolarMeter = function (container, meter, value, state, definition) {
    const min = Number.isFinite(Number(meter.min)) ? Number(meter.min) : -100;
    const max = Number.isFinite(Number(meter.max)) ? Number(meter.max) : 100;
    const current = setup.InteractiveEncounter.clamp(value, min, max);
    const row = document.createElement("div");
    row.className = `${meter.rowClass || "interactive-encounter-meter"} ${meter.className || ""}`.trim();
    const header = document.createElement("div");
    header.className = meter.headerClass || "interactive-encounter-meter-header";
    const name = document.createElement("span");
    name.textContent = setup.InteractiveEncounter.text(meter.label, state, definition);
    const status = document.createElement("span");
    status.textContent = typeof meter.status === "function"
        ? setup.InteractiveEncounter.text(meter.status(current, state, definition), state, definition)
        : String(current);
    header.append(name, status);
    const track = document.createElement("div");
    track.className = meter.trackClass || "interactive-encounter-bipolar-track";
    const center = document.createElement("div");
    center.className = meter.centerClass || "interactive-encounter-bipolar-center";
    const fill = document.createElement("div");
    const negative = current < 0;
    fill.className = `${meter.fillClass || "interactive-encounter-bipolar-fill"} ${negative ? (meter.negativeClass || "negative") : (meter.positiveClass || "positive")}`.trim();
    const halfRange = negative ? Math.abs(min) : Math.abs(max);
    const halfWidth = halfRange > 0 ? Math.min(50, Math.abs(current) / halfRange * 50) : 0;
    fill.style.width = `${halfWidth}%`;
    fill.style.left = negative ? `${50 - halfWidth}%` : "50%";
    track.append(center, fill);
    row.append(header, track);
    container.appendChild(row);
};

setup.InteractiveEncounter.renderMeters = function (container, definition, state) {
    const meters = Array.isArray(definition.ui && definition.ui.meters) ? definition.ui.meters : [];
    meters.forEach(meter => {
        const value = state[meter.key];
        if (meter.type === "bipolar") setup.InteractiveEncounter.renderBipolarMeter(container, meter, value, state, definition);
        else setup.InteractiveEncounter.renderLinearMeter(container, meter, value, state, definition);
    });
};

setup.InteractiveEncounter.renderChoices = function (container, definition, state, rerender) {
    const ui = definition.ui || {};
    const actions = setup.InteractiveEncounter.actions(definition, state);
    actions.forEach((action, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = ui.choiceClass || "interactive-encounter-choice";
        if (ui.debugIgnore) button.setAttribute("data-debug-ignore", "true");
        const label = document.createElement("span");
        label.className = ui.choiceLabelClass || "interactive-encounter-choice-label";
        const renderedLabel = typeof ui.actionLabel === "function" ? ui.actionLabel(action, state, definition) : action.label || action.id;
        label.textContent = ui.numberChoices === false ? String(renderedLabel) : `${index + 1}. ${renderedLabel}`;
        button.appendChild(label);
        button.addEventListener("click", () => {
            setup.InteractiveEncounter.apply(definition, state, action.id);
            if (typeof rerender === "function") rerender();
        });
        container.appendChild(button);
    });
};

setup.InteractiveEncounter.renderDefault = function (content, definition, state, options = {}) {
    const ui = definition.ui || {};
    content.innerHTML = "";
    if (ui.note) {
        const note = document.createElement("p");
        note.className = ui.noteClass || "interactive-encounter-note";
        note.textContent = setup.InteractiveEncounter.text(ui.note, state, definition);
        content.appendChild(note);
    }
    const layout = document.createElement("div");
    layout.className = ui.layoutClass || "interactive-encounter-layout";
    const narrative = document.createElement("section");
    narrative.className = ui.narrativeClass || "interactive-encounter-narrative";
    const heading = document.createElement("h3");
    heading.textContent = setup.InteractiveEncounter.text(ui.heading || ui.title || definition.id, state, definition);
    narrative.appendChild(heading);
    if ((Number(state.round) || 0) === 0 && ui.intro) {
        const introValues = typeof ui.intro === "function" ? ui.intro(state, definition) : ui.intro;
        (Array.isArray(introValues) ? introValues : [introValues]).filter(Boolean).forEach(text => {
            const paragraph = document.createElement("p");
            paragraph.textContent = setup.InteractiveEncounter.text(text, state, definition);
            narrative.appendChild(paragraph);
        });
    }
    if (!state.ended && ui.stageText) {
        const stageText = setup.InteractiveEncounter.text(ui.stageText, state, definition);
        if (stageText) {
            const stage = document.createElement("p");
            stage.className = ui.stageTextClass || "interactive-encounter-stage-text";
            stage.textContent = stageText;
            narrative.appendChild(stage);
        }
    }
    if (ui.feedbackText) {
        const feedbackText = setup.InteractiveEncounter.text(ui.feedbackText, state, definition);
        if (feedbackText) {
            const feedback = document.createElement("div");
            feedback.className = ui.feedbackClass || "interactive-encounter-feedback";
            feedback.textContent = feedbackText;
            narrative.appendChild(feedback);
        }
    }
    const rerender = () => setup.InteractiveEncounter.render(content, definition, state, options);
    if (!state.ended) {
        if (ui.prompt) {
            const prompt = document.createElement("p");
            prompt.className = ui.promptClass || "interactive-encounter-prompt";
            prompt.textContent = setup.InteractiveEncounter.text(ui.prompt, state, definition);
            narrative.appendChild(prompt);
        }
        const choices = document.createElement("div");
        choices.className = ui.choicesClass || "interactive-encounter-choices";
        setup.InteractiveEncounter.renderChoices(choices, definition, state, rerender);
        narrative.appendChild(choices);
    } else {
        const ending = document.createElement("div");
        const endingClass = typeof ui.endingClass === "function" ? ui.endingClass(state, definition) : ui.endingClass;
        ending.className = endingClass || "interactive-encounter-ending";
        const title = document.createElement("strong");
        title.textContent = setup.InteractiveEncounter.text(ui.endedTitle || "End", state, definition);
        const body = document.createElement("p");
        body.textContent = setup.InteractiveEncounter.text(ui.endingText, state, definition);
        ending.append(title, body);
        if (ui.endingExtra) {
            const extra = document.createElement("p");
            extra.className = ui.endingExtraClass || "interactive-encounter-ending-extra";
            extra.textContent = setup.InteractiveEncounter.text(ui.endingExtra, state, definition);
            if (extra.textContent) ending.appendChild(extra);
        }
        narrative.appendChild(ending);
    }
    const side = document.createElement("aside");
    side.className = ui.sideClass || "interactive-encounter-side";
    if (typeof ui.renderVisual === "function") ui.renderVisual(side, state, definition);
    else if (ui.visual) {
        const visual = document.createElement("div");
        visual.className = ui.visualClass || "interactive-encounter-visual";
        visual.style.backgroundImage = `url("${setup.InteractiveEncounter.text(ui.visual, state, definition)}")`;
        side.appendChild(visual);
    }
    const meters = document.createElement("div");
    meters.className = ui.metersClass || "interactive-encounter-meters";
    if (ui.sideHeader) {
        const sideHeader = document.createElement("div");
        sideHeader.className = ui.sideHeaderClass || "interactive-encounter-side-header";
        sideHeader.textContent = setup.InteractiveEncounter.text(ui.sideHeader, state, definition);
        meters.appendChild(sideHeader);
    }
    setup.InteractiveEncounter.renderMeters(meters, definition, state);
    side.appendChild(meters);
    layout.append(narrative, side);
    content.appendChild(layout);
    const footer = document.createElement("div");
    footer.className = ui.footerClass || "interactive-encounter-footer";
    const buttonClass = ui.footerButtonClass || "interactive-encounter-footer-button";
    if (state.ended && ui.resetLabel) {
        const reset = document.createElement("button");
        reset.type = "button";
        reset.className = buttonClass;
        reset.textContent = setup.InteractiveEncounter.text(ui.resetLabel, state, definition);
        reset.addEventListener("click", () => {
            const replacement = setup.InteractiveEncounter.create(definition, Object.assign({}, options.createOptions || {}, { mode: state.encounterMode }));
            Object.keys(state).forEach(key => delete state[key]);
            Object.assign(state, replacement);
            rerender();
        });
        footer.appendChild(reset);
    }
    if (ui.closeLabel) {
        const close = document.createElement("button");
        close.type = "button";
        close.className = buttonClass;
        close.textContent = setup.InteractiveEncounter.text(ui.closeLabel, state, definition);
        close.addEventListener("click", () => {
            if (typeof options.close === "function") options.close(state, definition);
            else if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close();
        });
        footer.appendChild(close);
    }
    if (footer.childNodes.length) content.appendChild(footer);
    return state;
};

setup.InteractiveEncounter.render = function (content, idOrDefinition, state, options = {}) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    if (typeof definition.render === "function") return definition.render(content, state, options, definition);
    return setup.InteractiveEncounter.renderDefault(content, definition, state, options);
};

setup.InteractiveEncounter.open = function (idOrDefinition, options = {}) {
    const definition = setup.InteractiveEncounter.get(idOrDefinition);
    if (!setup.GameModal || typeof setup.GameModal.open !== "function") return null;
    const createOptions = Object.assign({}, options.createOptions || {}, { mode: options.mode || definition.mode || "runtime" });
    const state = options.state || setup.InteractiveEncounter.create(definition, createOptions);
    const title = setup.InteractiveEncounter.text(options.title || definition.ui && definition.ui.title || definition.id, state, definition);
    setup.GameModal.open(title, content => {
        setup.InteractiveEncounter.render(content, definition, state, {
            createOptions,
            close: options.close
        });
    }, options.modalClass || definition.ui && definition.ui.modalClass || "interactive-encounter-modal", options.onClose);
    return state;
};
