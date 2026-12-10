"use strict";

/*
 * Navigation policy for the game.
 *
 * SugarCube requires at least one history state.  Keeping exactly one state
 * disables rewind while still committing every gameplay mutation to the
 * active moment, session storage and manual saves.
 */
setup.Navigation = setup.Navigation || {};

setup.Navigation.configure = function () {
    if (typeof Config === "undefined" || !Config.history) return;
    Config.history.maxStates = 1;
    Config.history.controls = false;
};

setup.Navigation.refresh = function (passage, options) {
    const settings = options || {};
    const target = String(passage || (typeof State !== "undefined" ? State.passage : "") || "");
    if (setup.GameTime?.terminalState?.() && target !== "BastionDeath" && target !== "BastionExpelled") return null;
    if (!target || typeof Engine === "undefined" || typeof Engine.play !== "function") return null;

    if (settings.closeModal !== false && setup.GameModal && typeof setup.GameModal.close === "function") {
        setup.GameModal.close({ silent: true, finalizeConversation: true });
    }
    if (settings.updateSidebar !== false && typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
        UIBar.update();
    }

    /* Do not use Engine.show() here. A gameplay refresh must create the single
       replacement moment so that state changes are immediately saveable. */
    return Engine.play(target);
};

setup.Navigation.configure();
