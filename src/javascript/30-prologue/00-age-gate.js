"use strict";

/* The intro is an adult-content self-declaration, not identity verification.
 * The local marker remembers a prior explicit choice on this device and is
 * deliberately independent from campaign saves and SugarCube history. */
setup.AgeGate = setup.AgeGate || {};
setup.AgeGate.STORAGE_KEY = "soupir-the-bastion.adult-consent.v1";
setup.AgeGate._approvedThisRun = false;
setup.AgeGate._declinedThisRun = false;
setup.AgeGate.approved = function () {
    return !setup.AgeGate._declinedThisRun && (setup.AgeGate._approvedThisRun || setup.AgeGate.confirmed());
};
setup.AgeGate.requiresConfirmation = function () {
    return !setup.AgeGate.approved();
};
setup.AgeGate.confirmed = function () {
    try {
        return typeof localStorage !== "undefined"
            && localStorage.getItem(setup.AgeGate.STORAGE_KEY) === "confirmed";
    } catch (error) {
        /* Private browsing and restricted WebViews must remain playable. */
        return false;
    }
};
setup.AgeGate.confirm = function () {
    setup.AgeGate._declinedThisRun = false;
    setup.AgeGate._approvedThisRun = true;
    try {
        if (typeof localStorage !== "undefined") {
            localStorage.setItem(setup.AgeGate.STORAGE_KEY, "confirmed");
        }
    } catch (error) { /* Self-declaration still works without persistent storage. */ }
    Engine.play("Start");
};
setup.AgeGate.decline = function () {
    setup.AgeGate._declinedThisRun = true;
    setup.AgeGate._approvedThisRun = false;
    Engine.play("AgeGateExit");
    /* The exit is not a saved game. Without clearing the active state SugarCube
     * restores this dead-end on the next F5 instead of displaying the gate. */
    try {
        if (typeof sessionStorage !== "undefined") {
            sessionStorage.removeItem(setup.SAVE_FORMAT.sessionStateKey);
        }
    } catch (error) { /* Restricted WebView: keep the visible exit page. */ }
};
setup.AgeGate.render = function (output) {
    const known = setup.AgeGate.confirmed();
    const message = document.createElement("p");
    const messageKey = known ? "intro.age.remembered" : "intro.age.prompt";
    message.className = "intro-age-message";
    message.dataset.soupirI18nKey = messageKey;
    message.dataset.soupirI18nKind = "text";
    message.textContent = setup.t(messageKey);
    output.appendChild(message);
    const privacy = document.createElement("p");
    privacy.className = "intro-age-message intro-beta-notice";
    privacy.textContent = setup.BetaTelemetry ? setup.BetaTelemetry.t("welcome") : "";
    output.appendChild(privacy);

    const buttons = document.createElement("div");
    buttons.className = "intro-age-buttons";
    const accept = document.createElement("button");
    const acceptKey = known ? "intro.enter" : "intro.age.confirm";
    accept.type = "button";
    accept.className = "intro-age-confirm";
    accept.dataset.soupirI18nKey = acceptKey;
    accept.dataset.soupirI18nKind = "text";
    accept.textContent = setup.t(acceptKey);
    accept.addEventListener("click", setup.AgeGate.confirm);
    buttons.appendChild(accept);

    const exit = document.createElement("button");
    exit.type = "button";
    exit.className = "intro-age-decline";
    exit.dataset.soupirI18nKey = "intro.age.decline";
    exit.dataset.soupirI18nKind = "text";
    exit.textContent = setup.t("intro.age.decline");
    exit.addEventListener("click", setup.AgeGate.decline);
    buttons.appendChild(exit);
    output.appendChild(buttons);
};

Macro.add("agegate", {
    handler() {
        const host = document.createElement("div");
        host.className = "intro-age-gate";
        setup.AgeGate.render(host);
        this.output.appendChild(host);
    }
});

/* Both the built-in saves menu and import-from-disk must remain inaccessible
 * until an explicit adult self-declaration. A stored confirmation from a
 * previous launch still counts, but declining suppresses access this run. */
setup.AgeGate.refreshSaveMenu = function () {
    if (typeof document === "undefined" || !document.querySelector) return;
    const item = document.querySelector("#menu-item-saves");
    if (!item) return;
    const restricted = setup.AgeGate.requiresConfirmation();
    item.hidden = restricted;
    item.setAttribute("aria-hidden", restricted ? "true" : "false");
};
if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("click", event => {
        if (!setup.AgeGate.requiresConfirmation() || !event.target || !event.target.closest) return;
        if (event.target.closest("#menu-item-saves")) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);
}
if (typeof $ === "function") {
    $(document).on(":passagedisplay :dialogopened", setup.AgeGate.refreshSaveMenu);
    $(document).on(":passagestart", () => {
        if (!setup.AgeGate.requiresConfirmation()) return;
        const passage = typeof State !== "undefined" ? String(State.passage || "") : "";
        if (!passage || passage === "Intro" || passage === "AgeGateExit") return;
        /* A restored session bypasses Config.saves.onLoad on SugarCube 2.30.
         * Redirect without rendering adult gameplay while unconfirmed. */
        if (typeof setTimeout === "function") setTimeout(() => {
            if (setup.AgeGate.requiresConfirmation() && typeof State !== "undefined"
                && State.passage !== "Intro" && State.passage !== "AgeGateExit"
                && typeof Engine !== "undefined") Engine.play("Intro");
        }, 0);
    });
}

/* v0.3.79: an informational welcome, separate from the adult gate and saves.
 * One display per loaded game document, only on the real Intro passage. */
setup.WelcomeFeedback = setup.WelcomeFeedback || {};
setup.WelcomeFeedback.shown = false;
setup.WelcomeFeedback.show = function () {
    if (setup.WelcomeFeedback.shown || typeof State === "undefined" || State.passage !== "Intro"
        || !document.querySelector(".intro-page-content") || document.querySelector(".soupir-modal-backdrop")
        || !setup.GameModal || typeof setup.GameModal.open !== "function") return false;
    const bindText = (element, key) => {
        element.dataset.soupirI18nKey = key;
        element.dataset.soupirI18nKind = "text";
        element.textContent = setup.t(key);
        return element;
    };
    setup.GameModal.open(setup.t("intro.feedback.title"), content => {
        const dialog = content.closest(".soupir-modal");
        const title = bindText(dialog.querySelector(".soupir-modal-header h2"), "intro.feedback.title");
        title.id = "intro-feedback-title";
        dialog.querySelector(".soupir-modal-close").setAttribute("data-pilot-ui-only", "true");
        dialog.removeAttribute("aria-label");
        dialog.setAttribute("aria-labelledby", title.id);
        const panel = document.createElement("div");
        panel.className = "intro-feedback-panel";
        const lead = bindText(document.createElement("p"), "intro.feedback.lead");
        const request = bindText(document.createElement("p"), "intro.feedback.request");
        const email = document.createElement("a");
        email.className = "intro-feedback-email";
        email.setAttribute("data-pilot-ui-only", "true");
        email.href = "mailto:soupirgames@gmail.com";
        email.textContent = "soupirgames@gmail.com";
        const thanks = bindText(document.createElement("p"), "intro.feedback.thanks");
        // The intro's language selector is behind the modal. Allow changing
        // the language here too, using the existing preference and live i18n.
        const languages = document.createElement("div");
        languages.className = "language-selector intro-feedback-languages";
        for (const language of Object.keys(setup.languageDefinitions)) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "language-button";
            button.setAttribute("data-pilot-ui-only", "true");
            button.dataset.soupirLanguage = language;
            button.classList.toggle("selected", setup.getLanguageName() === language);
            button.textContent = language;
            button.addEventListener("click", () => setup.setLanguage(language));
            languages.appendChild(button);
        }
        const dismiss = bindText(document.createElement("button"), "intro.feedback.continue");
        dismiss.type = "button";
        dismiss.className = "intro-feedback-continue";
        dismiss.setAttribute("data-pilot-ui-only", "true");
        dismiss.addEventListener("click", () => setup.GameModal.close());
        panel.append(lead, request, email, thanks, languages, dismiss);
        content.appendChild(panel);
    }, "intro-feedback-modal", null, { readOnly: true });
    setup.WelcomeFeedback.shown = Boolean(document.querySelector(".intro-feedback-modal"));
    return setup.WelcomeFeedback.shown;
};
if (typeof $ === "function") {
    $(document).on(":passagedisplay.welcome-feedback079", setup.WelcomeFeedback.show);
}
