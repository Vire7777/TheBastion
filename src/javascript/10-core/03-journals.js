"use strict";

/* Bounded persistent logs. Gameplay collections and active queues are not
 * journals and are deliberately left untouched. */
setup.Journal = setup.Journal || {};
setup.Journal.LIMITS = Object.freeze({
    reputation: 80,
    councilComplaints: 50,
    councilDeaths: 50,
    councilHearings: 40,
    councilTransactions: 40,
    npcReceivedGifts: 20,
    npcGiftMemory: 20,
    sabotage: 60
});

setup.Journal.trim = function (array, limit) {
    if (!Array.isArray(array)) return [];
    const maximum = Math.max(0, Math.floor(Number(limit) || 0));
    if (maximum === 0) {
        array.length = 0;
        return array;
    }
    if (array.length > maximum) array.splice(0, array.length - maximum);
    return array;
};

setup.Journal.trimOldestWhere = function (array, limit, removable) {
    if (!Array.isArray(array)) return [];
    const maximum = Math.max(0, Math.floor(Number(limit) || 0));
    let excess = Math.max(0, array.length - maximum);
    for (let index = 0; index < array.length && excess > 0;) {
        if (typeof removable !== "function" || removable(array[index])) {
            array.splice(index, 1);
            excess -= 1;
        } else {
            index += 1;
        }
    }
    return array;
};

setup.Journal.push = function (array, entry, limit) {
    if (!Array.isArray(array)) throw new TypeError("Journal target must be an array.");
    array.push(entry);
    setup.Journal.trim(array, limit);
    return entry;
};

setup.Journal.trimVariables = function (variables) {
    if (!variables || typeof variables !== "object") return variables;

    setup.Journal.trim(variables.districtReputationHistory, setup.Journal.LIMITS.reputation);
    setup.Journal.trim(variables.bastionReputationHistory, setup.Journal.LIMITS.reputation);

    const council = variables.councilHouse;
    if (council && typeof council === "object") {
        setup.Journal.trim(council.complaints, setup.Journal.LIMITS.councilComplaints);
        setup.Journal.trim(council.deathRecords, setup.Journal.LIMITS.councilDeaths);
        setup.Journal.trimOldestWhere(
            council.hearings,
            setup.Journal.LIMITS.councilHearings,
            hearing => !hearing || hearing.status !== "summoned"
        );
        if (council.housing && typeof council.housing === "object") {
            setup.Journal.trim(council.housing.transactions, setup.Journal.LIMITS.councilTransactions);
        }
    }

    if (variables.sabotageEffects && typeof variables.sabotageEffects === "object") {
        setup.Journal.trim(variables.sabotageEffects.history, setup.Journal.LIMITS.sabotage);
    }

    const population = Array.isArray(variables.npcPopulation) ? variables.npcPopulation : [];
    population.forEach(person => {
        const profile = person && person.interactionProfile;
        if (!profile || typeof profile !== "object") return;
        setup.Journal.trim(profile.receivedGifts, setup.Journal.LIMITS.npcReceivedGifts);
        if (profile.memory && typeof profile.memory === "object") {
            setup.Journal.trim(profile.memory.giftsFromPlayer, setup.Journal.LIMITS.npcGiftMemory);
        }
    });

    return variables;
};

setup.Journal.trimCurrentState = function () {
    setup.Journal.trim(setup.Reputation.list("districtReputationHistory"), setup.Journal.LIMITS.reputation);
    setup.Journal.trim(setup.Reputation.list("bastionReputationHistory"), setup.Journal.LIMITS.reputation);

    const council = setup.WorldState.section("councilHouse");
    if (council && typeof council === "object") {
        setup.Journal.trim(council.complaints, setup.Journal.LIMITS.councilComplaints);
        setup.Journal.trim(council.deathRecords, setup.Journal.LIMITS.councilDeaths);
        setup.Journal.trimOldestWhere(
            council.hearings,
            setup.Journal.LIMITS.councilHearings,
            hearing => !hearing || hearing.status !== "summoned"
        );
        if (council.housing && typeof council.housing === "object") {
            setup.Journal.trim(council.housing.transactions, setup.Journal.LIMITS.councilTransactions);
        }
    }

    const sabotage = setup.WorldState.section("sabotageEffects");
    if (sabotage && typeof sabotage === "object") {
        setup.Journal.trim(sabotage.history, setup.Journal.LIMITS.sabotage);
    }

    setup.NPCState.population().forEach(person => {
        const profile = person && person.interactionProfile;
        if (!profile || typeof profile !== "object") return;
        setup.Journal.trim(profile.receivedGifts, setup.Journal.LIMITS.npcReceivedGifts);
        if (profile.memory && typeof profile.memory === "object") {
            setup.Journal.trim(profile.memory.giftsFromPlayer, setup.Journal.LIMITS.npcGiftMemory);
        }
    });
};
