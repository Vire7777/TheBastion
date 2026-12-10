"use strict";
/* v0.2.126: seated councillors have a real recurring public duty.
 * The original NPC is moved by the ordinary schedule hook, not spawned,
 * teleported by the scene or made permanently available. */
setup.CouncilPresence = setup.CouncilPresence || {};
(() => {
    const A = setup.CouncilPresence;
    A.update = function () {
        const record = setup.WorldState.record(); // state-record: ensure
        const politics = record?.councilHouse?.politics;
        if (!politics || !Array.isArray(politics.councilIds) || !politics.councilIds.length) return;
        const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
        const minutes = (Number(setup.WorldState.currentHour()) || 0) * 60
            + (Number(setup.WorldState.currentMinute()) || 0);
        if (minutes < 10 * 60 || minutes >= 18 * 60) return;
        const ids = politics.councilIds;
        for (let index = 0; index < ids.length; index++) {
            // One predictable day every seven; stagger councillors across the week.
            if (((day - 1) % 7) !== ((index * 3) % 7)) continue;
            const member = setup.NPC.personById(ids[index]);
            if (!member || member.alive === false || !member.state || member.state.expeditionAwayId
                || member.state.injury?.severity >= 40 || member.state.illness?.severity >= 40
                || member.state.activity === "sleeping" || member.state.activity === "waitingTreatment") continue;
            // Preserve essential medical/guard duty during scheduled shifts.
            const duringShift = member.shift && member.workLocation && setup.NPC.isDuring(minutes,
                member.shift[0], member.shift[1]);
            if (duringShift && ["guard", "medic", "orderly"].includes(member.occupation)) continue;
            member.state.currentLocation = setup.CouncilHouse.LOCATION_ID;
            member.state.currentVenue = null;
            member.state.activity = "councilPermanence";
        }
    };
    if (setup.NPCScheduleHooks?.register)
        setup.NPCScheduleHooks.register("council-public-presence-126", 65, A.update);
})();
