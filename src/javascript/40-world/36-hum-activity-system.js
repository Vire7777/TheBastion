"use strict";

/*
 * The Hum is not only ambience. Rare spontaneous shifts leave a short-lived
 * physical state on the Bastion and can change stress and mycelium-work risk.
 * The cause remains deliberately unexplained.
 */
setup.HumActivity = setup.HumActivity || {};
setup.HumActivity.VERSION = 1;
setup.HumActivity.DURATION_MINUTES = 180;
setup.HumActivity.MODES = Object.freeze({
    pressure: Object.freeze({ stress: 3, myceliumRisk: 4 }),
    quick: Object.freeze({ stress: 2, myceliumRisk: 3 }),
    silence: Object.freeze({ stress: 5, myceliumRisk: 5 }),
    deep: Object.freeze({ stress: -2, myceliumRisk: -1 })
});

setup.HumActivity.defaultState = function () {
    return { version: setup.HumActivity.VERSION, mode: "steady", untilMinute: 0, shifts: 0, lastMode: "steady" };
};

setup.HumActivity.ensure = function () {
    const state = setup.WorldState.section("humActivity", setup.HumActivity.defaultState());
    setup.Utils.ensureDefaults(state, setup.HumActivity.defaultState());
    state.version = setup.HumActivity.VERSION;
    if ((Number(state.untilMinute) || 0) <= setup.WorldState.absoluteMinute()) {
        state.mode = "steady";
        state.untilMinute = 0;
    }
    return state;
};

setup.HumActivity.mode = function () {
    return setup.HumActivity.ensure().mode || "steady";
};

setup.HumActivity.myceliumRiskDelta = function () {
    const definition = setup.HumActivity.MODES[setup.HumActivity.mode()];
    return definition ? Number(definition.myceliumRisk) || 0 : 0;
};

setup.HumActivity.applyShift = function (mode) {
    const id = setup.HumActivity.MODES[mode] ? mode : "pressure";
    const definition = setup.HumActivity.MODES[id];
    const state = setup.HumActivity.ensure();
    state.mode = id;
    state.lastMode = id;
    state.untilMinute = setup.WorldState.absoluteMinute() + setup.HumActivity.DURATION_MINUTES;
    state.shifts = Math.max(0, Math.floor(Number(state.shifts) || 0)) + 1;
    if (definition.stress) setup.Survival.adjustNeed("stress", Number(definition.stress));
    setup.Survival.refreshUI();
    if (id === "silence" && setup.WorldDiscoveries?.recordHumSilence)
        setup.WorldDiscoveries.recordHumSilence(state);
    if (setup.SceneAudio && typeof setup.SceneAudio.sync === "function" && typeof document !== "undefined")
        setup.SceneAudio.sync();
    return state;
};

setup.HumActivity.pickMode = function () {
    const ids = ["pressure", "quick", "silence", "deep"];
    const state = setup.HumActivity.ensure();
    const candidates = ids.filter(id => id !== state.lastMode);
    return setup.RNG.pick(candidates.length ? candidates : ids, "bastion-hum-shift-mode") || "pressure";
};

setup.HumActivity.openEvent = function (instance) {
    const mode = instance.mode || "pressure";
    setup.HumActivity.applyShift(mode);
    setup.ContextEvents.openScene(setup.t("hum.event.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(`hum.event.${mode}.scene`));
        setup.ContextEvents.paragraph(content, setup.t(`hum.event.${mode}.reaction`), "context-event-detail");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("hum.event.continue"), () => {
            setup.ContextEvents.showResult(instance, {
                title: setup.t("hum.event.result.title"),
                text: setup.t(`hum.event.${mode}.result`),
                outcome: mode,
                tone: mode === "deep" ? "good" : "neutral",
                details: { mode, untilMinute: setup.HumActivity.ensure().untilMinute }
            });
        }, { className: "is-highlighted" });
        content.appendChild(actions);
    }, `hum-shift-event hum-shift-${mode}`);
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "bastion-hum-shift",
        family: "hum-shift",
        repeatPolicy: "repeatable",
        weight: 0.9,
        difficultyTone: "neutral",
        trigger: {
            passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice(),
            sources: ["travel", "wait", "ambient"]
        },
        createInstance() {
            return { mode: setup.HumActivity.pickMode() };
        },
        open(instance) {
            setup.HumActivity.openEvent(instance);
        }
    });
}
