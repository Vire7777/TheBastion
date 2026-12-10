"use strict";
/* Council reviews are daily administrative work, not a 15-minute service.
 * Persist last-run days with the campaign so F5 cannot execute a daily
 * decision twice. */
setup.CouncilDaily = setup.CouncilDaily || {};
(() => {
    const A = setup.CouncilDaily;
    A.once = function (name, callback) {
        if (!setup.WorldState.hasSeenMap()) return;
        const hour = Number(setup.WorldState.currentHour()) || 0;
        // Meetings require real public opening hours; schedule after 10 am.
        if (hour < 10) return;
        const progress = setup.WorldState.section("councilDaily126", {lastRun:{}});
        const found = progress.lastRun || (progress.lastRun = {});
        const day = setup.WorldState.currentDay();
        if (found[name] === day) return;
        // Mark after success, so failed hooks remain retryable.
        callback();
        found[name] = day;
    };
})();
