"use strict";

/*
 * SOUPIR: The Bastion
 * Shared casual-work market.
 *
 * Casual jobs may pay well by the hour, but they are not stable employment:
 * offers are generated per district and day and each concrete task disappears
 * after acceptance. There is no Bastion-wide or district-wide daily quota.
 */
setup.CasualWork = setup.CasualWork || {};
setup.CasualWork.VERSION = 3;
setup.CasualWork.PROFILES = Object.freeze({
    1:  { chance: 62, maximum: 2 },
    2:  { chance: 100, minimum: 1, maximum: 3, guaranteed: true },
    3:  { chance: 48, maximum: 2 },
    4:  { chance: 78, maximum: 2 },
    5:  { chance: 58, maximum: 2 },
    6:  { chance: 56, maximum: 2 },
    7:  { chance: 64, maximum: 2 },
    8:  { chance: 60, maximum: 2 },
    9:  { chance: 72, maximum: 2 },
    10: { chance: 66, maximum: 2 },
    13: { chance: 42, maximum: 1 }
});

setup.CasualWork.currentDay = function () {
    return Math.max(1, Number(setup.WorldState.currentDay()) || 1);
};

setup.CasualWork.ensure = function () {
    const variables = setup.WorldState.record() || {}; // state-record: ensure
    if (!variables.casualWork || typeof variables.casualWork !== "object" || Array.isArray(variables.casualWork)) {
        variables.casualWork = {};
    }
    const state = variables.casualWork;
    state.version = setup.CasualWork.VERSION;
    if (!state.offers || typeof state.offers !== "object" || Array.isArray(state.offers)) state.offers = {};
    if (!Array.isArray(state.accepted)) state.accepted = [];
    const day = setup.CasualWork.currentDay();
    if (Number(state.day) !== day) {
        state.day = day;
        state.accepted = [];
    }
    return state;
};

setup.CasualWork.shuffle = function (values) {
    const result = Array.isArray(values) ? values.slice() : [];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swap = setup.Utils.randomInt(0, index);
        [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
};

setup.CasualWork.generate = function (locationId, jobIds) {
    const id = Number(locationId) || 0;
    const state = setup.CasualWork.ensure();
    const day = setup.CasualWork.currentDay();
    const identifiers = Array.from(new Set((jobIds || []).map(String).filter(Boolean))).sort();
    const profile = setup.CasualWork.PROFILES[id] || { chance: 55, maximum: 1 };
    const profileSignature = [
        Number(profile.chance) || 0,
        Number(profile.minimum) || 0,
        Number(profile.maximum) || 1,
        profile.guaranteed ? 1 : 0
    ].join(":");
    const signature = `${identifiers.join("|")}::${profileSignature}`;
    const current = state.offers[id];
    if (current && Number(current.day) === day && current.signature === signature && Array.isArray(current.ids)) {
        return current;
    }

    const acceptedIds = new Set(state.accepted
        .filter(entry => Number(entry.locationId) === id)
        .map(entry => String(entry.jobId)));
    const availableIdentifiers = identifiers.filter(identifier => !acceptedIds.has(identifier));
    const maximum = availableIdentifiers.length
        ? Math.max(1, Math.min(Number(profile.maximum) || 1, availableIdentifiers.length))
        : 0;
    const minimum = maximum
        ? Math.max(0, Math.min(Number(profile.minimum) || 0, maximum))
        : 0;
    let count = 0;
    if (identifiers.length && profile.guaranteed) {
        count = setup.Utils.randomInt(Math.max(1, minimum), maximum);
    } else {
        const offerChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(profile.chance)
            : profile.chance;
        const secondOfferChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(30, { scale: 0.75 })
            : 30;
        if (setup.Utils.randomInt(1, 100) <= offerChance) {
            count = maximum > 1 && setup.Utils.randomInt(1, 100) <= secondOfferChance ? 2 : 1;
            count = Math.max(minimum, Math.min(count, maximum));
        }
    }

    const offer = {
        day,
        signature,
        ids: setup.CasualWork.shuffle(availableIdentifiers).slice(0, count),
        claimed: []
    };
    state.offers[id] = offer;
    return offer;
};

setup.CasualWork.offerIds = function (locationId, jobIds) {
    const offer = setup.CasualWork.generate(locationId, jobIds);
    const claimed = new Set(Array.isArray(offer.claimed) ? offer.claimed.map(String) : []);
    return offer.ids.filter(id => !claimed.has(String(id)));
};

setup.CasualWork.acceptedCount = function () {
    return setup.CasualWork.ensure().accepted.length;
};

/* A task cannot be accepted if its full working time would extend past
 * the local shift.  This one rule is shared by offer boards and direct API
 * calls, and is checked before claiming a single-use offer. */
setup.CasualWork.workWindow = function (locationId) {
    const id = Number(locationId);
    const defs = {
        1: [setup.EntranceBarracks.WORK_OPEN_MINUTE, setup.EntranceBarracks.WORK_CLOSE_MINUTE],
        2: [setup.ExpeditionYard.OPEN_MINUTE, setup.ExpeditionYard.CLOSE_MINUTE],
        3: [setup.InfirmaryDistrict.OPEN_MINUTE, setup.InfirmaryDistrict.CLOSE_MINUTE],
        4: [setup.CentralSquare.OPEN_MINUTE, setup.CentralSquare.CLOSE_MINUTE],
        5: [setup.InsectWorks.SERVICE_OPEN, setup.InsectWorks.SERVICE_CLOSE],
        6: [setup.MyceliumWorks.OPEN_MINUTE, setup.MyceliumWorks.CLOSE_MINUTE],
        7: [setup.Warehouses.OPEN_MINUTE, setup.Warehouses.CLOSE_MINUTE],
        8: [setup.Workshops.OPEN_MINUTE, setup.Workshops.CLOSE_MINUTE],
        9: [setup.CommunalRestaurant.OPEN_MINUTE, setup.CommunalRestaurant.CLOSE_MINUTE],
        10: [7 * 60, 22 * 60],
        13: [7 * 60, 20 * 60]
    };
    return defs[id] || null;
};

setup.CasualWork.fitsBeforeClosing = function (locationId, duration) {
    const window = setup.CasualWork.workWindow(locationId);
    const minutes = Number(duration);
    if (!window || !Number.isFinite(minutes) || minutes <= 0) return false;
    const now = setup.WorldState.minuteOfDay();
    if (Number(locationId) === 13 && setup.UpperDistrict && typeof setup.UpperDistrict.hasAccess === "function"
        && !setup.UpperDistrict.hasAccess()) return false;
    return now >= window[0] && now < window[1] && now + minutes <= window[1];
};

setup.CasualWork.jobDefinition = function (locationId, jobId) {
    const id = Number(locationId);
    const sources = {
        1: setup.EntranceBarracks.CASUAL_JOBS,
        2: setup.ExpeditionYard.JOBS,
        3: setup.InfirmaryDistrict.SMALL_JOBS,
        5: typeof setup.InsectWorks.casualJobs === "function" ? setup.InsectWorks.casualJobs() : null,
        6: setup.MyceliumWorks.SMALL_JOBS,
        7: setup.Warehouses.SMALL_JOBS,
        9: setup.CommunalRestaurant.SMALL_JOBS,
        10: setup.LowerDistrict.SMALL_JOBS,
        13: setup.UpperDistrict.SMALL_JOBS
    };
    return sources[id] && sources[id][jobId] || null;
};

setup.CasualWork.canFitJob = function (locationId, jobId) {
    const job = setup.CasualWork.jobDefinition(locationId, jobId);
    return Boolean(job && setup.CasualWork.fitsBeforeClosing(locationId, job.duration ?? job.minutes));
};

setup.CasualWork.canAccept = function (locationId, jobId, jobIds) {
    const id = String(jobId || "");
    return setup.CasualWork.offerIds(locationId, jobIds).includes(id)
        && setup.CasualWork.canFitJob(locationId, id);
};

setup.CasualWork.claim = function (locationId, jobId, jobIds) {
    const districtId = Number(locationId) || 0;
    const id = String(jobId || "");
    if (!setup.CasualWork.canAccept(districtId, id, jobIds)) return false;
    const state = setup.CasualWork.ensure();
    const offer = setup.CasualWork.generate(districtId, jobIds);
    if (!Array.isArray(offer.claimed)) offer.claimed = [];
    offer.claimed.push(id);
    state.accepted.push({ locationId: districtId, jobId: id });
    return true;
};

setup.CasualWork.statusKey = function (locationId, jobIds) {
    const offered = setup.CasualWork.offerIds(locationId, jobIds);
    if (!offered.length) return "casualWork.none";
    return offered.some(id => setup.CasualWork.canFitJob(locationId, id)) ? "" : "casualWork.closed";
};

setup.CasualWork.appendStatus = function (container, locationId, jobIds) {
    const key = setup.CasualWork.statusKey(locationId, jobIds);
    if (!key || !container) return false;
    const message = document.createElement("p");
    message.className = "modal-empty";
    message.textContent = setup.t(key);
    container.appendChild(message);
    return true;
};

/* Some districts reveal work through play instead of a public offer board.
   These helpers keep each revealed task single-use for the current day without
   imposing a quota on other tasks or districts. */
setup.CasualWork.canAcceptRevealed = function (locationId, jobId) {
    const districtId = Number(locationId) || 0;
    const id = String(jobId || "");
    if (!id) return false;
    return !setup.CasualWork.ensure().accepted.some(entry => (
        Number(entry.locationId) === districtId && String(entry.jobId) === id
    ));
};

setup.CasualWork.claimRevealed = function (locationId, jobId) {
    const districtId = Number(locationId) || 0;
    const id = String(jobId || "");
    if (!setup.CasualWork.canAcceptRevealed(districtId, id)) return false;
    setup.CasualWork.ensure().accepted.push({ locationId: districtId, jobId: id });
    return true;
};
