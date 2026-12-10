"use strict";

/* SOUPIR: The Bastion — clandestine network state, discovery and disclosure. */
setup.Clandestine = setup.Clandestine || {};
setup.Drugs = setup.Drugs || {};

setup.Clandestine.NETWORK_DEFINITIONS = Object.freeze({
    pressDiversion: Object.freeze({ locationId: 6, labelKey: "clandestine.network.pressDiversion", tolerance: 22 }),
    infirmaryLeak: Object.freeze({ locationId: 3, labelKey: "clandestine.network.infirmaryLeak", tolerance: 18 }),
    lowerBar: Object.freeze({ locationId: 10, labelKey: "clandestine.network.lowerBar", tolerance: 58 }),
    streetDealers: Object.freeze({ locationId: 10, labelKey: "clandestine.network.streetDealers", tolerance: 45 }),
    officialProtection: Object.freeze({ locationId: 1, labelKey: "clandestine.network.officialProtection", tolerance: 12 }),
    ritualCircle: Object.freeze({ locationId: 12, labelKey: "clandestine.network.ritualCircle", tolerance: 32 })
});


setup.Clandestine.defaultNetworkState = function () {
    return { discovered: false, discoveredDay: null, source: null, trust: 0, heat: 0, debt: 0, contactIds: [] };
};

setup.Clandestine.defaultState = function () {
    const networks = {};
    Object.keys(setup.Clandestine.NETWORK_DEFINITIONS).forEach(id => { networks[id] = setup.Clandestine.defaultNetworkState(); });
    return {
        version: 1,
        networks,
        knownSuppliers: {},
        supplierSales: {},
        /* v105: finite weekly deliveries, not a daily stock roll. */
        supplierLots: {},
        networkTreasury: {},
        purchases: 0,
        playerSales: 0,
        playerHeat: 0,
        denunciations: 0,
        blackmailEncounters: 0,
        enforcementEncounters: 0,
        policy: {
            status: "restrictedTolerated",
            enforcementPressure: 55,
            medicalUseProtected: true,
            toleranceFloor: 18
        }
    };
};


setup.Clandestine.ensure = function () {
    const state = setup.WorldState.section("clandestineState", setup.Clandestine.defaultState());
    setup.Utils.ensureDefaults(state, setup.Clandestine.defaultState());
    state.networks = state.networks && typeof state.networks === "object" ? state.networks : {};
    Object.keys(setup.Clandestine.NETWORK_DEFINITIONS).forEach(id => {
        if (!state.networks[id] || typeof state.networks[id] !== "object") state.networks[id] = setup.Clandestine.defaultNetworkState();
        setup.Utils.ensureDefaults(state.networks[id], setup.Clandestine.defaultNetworkState());
        state.networks[id].contactIds = Array.isArray(state.networks[id].contactIds) ? [...new Set(state.networks[id].contactIds.filter(Boolean))] : [];
        state.networks[id].trust = setup.Utils.clamp(Number(state.networks[id].trust) || 0, -100, 100);
        state.networks[id].heat = setup.Utils.clamp(Number(state.networks[id].heat) || 0, 0, 100);
        state.networks[id].debt = Math.max(0, Math.floor(Number(state.networks[id].debt) || 0));
    });
    state.knownSuppliers = state.knownSuppliers && typeof state.knownSuppliers === "object" ? state.knownSuppliers : {};
    state.supplierSales = state.supplierSales && typeof state.supplierSales === "object" ? state.supplierSales : {};
    state.supplierLots = state.supplierLots && typeof state.supplierLots === "object" ? state.supplierLots : {};
    state.networkTreasury = state.networkTreasury && typeof state.networkTreasury === "object" ? state.networkTreasury : {};
    state.playerSales = Math.max(0, Math.floor(Number(state.playerSales) || 0));
    state.playerHeat = setup.Utils.clamp(Number(state.playerHeat) || 0, 0, 100);
    state.denunciations = Math.max(0, Math.floor(Number(state.denunciations) || 0));
    state.blackmailEncounters = Math.max(0, Math.floor(Number(state.blackmailEncounters) || 0));
    setup.Clandestine.seedPlayerBackground(state);
    const population = setup.Drugs.ensureNPCProfiles();
    const standaloneIds = new Set(population
        .filter(person => setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person))
        .map(person => person.id));
    standaloneIds.forEach(id => {
        delete state.knownSuppliers[id];
        delete state.supplierSales[id];
        delete state.supplierLots[id];
    });
    Object.values(state.networks).forEach(network => {
        network.contactIds = network.contactIds.filter(id => !standaloneIds.has(id));
    });
    return state;
};

setup.Clandestine.seedPlayerBackground = function (state) {
    if (state.backgroundSeeded) return;
    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter() : null;
    if (character && character.occupation === "dealer") {
        ["streetDealers", "lowerBar"].forEach(id => {
            const network = state.networks[id];
            network.discovered = true;
            network.discoveredDay = setup.WorldState.currentDay();
            network.source = "background:dealer";
            network.trust = Math.max(network.trust, 12);
        });
    }
    state.backgroundSeeded = true;
};


setup.Clandestine.network = function (id) {
    const state = setup.Clandestine.ensure();
    return state.networks[id] || null;
};

setup.Clandestine.discoverNetwork = function (id, source, person) {
    if (person && setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return false;
    const network = setup.Clandestine.network(id);
    if (!network) return false;
    const first = !network.discovered;
    network.discovered = true;
    network.discoveredDay = network.discoveredDay || setup.WorldState.currentDay();
    network.source = network.source || source || "unknown";
    if (person && person.id && !network.contactIds.includes(person.id)) network.contactIds.push(person.id);
    if (person && person.id) setup.Clandestine.knownSupplier(person, id, source);
    return first;
};

setup.Clandestine.knownSupplier = function (person, networkId, source) {
    if (!setup.Utils.isAdult(person) || !person.id) return null;
    if (setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)) return null;
    const state = setup.Clandestine.ensure();
    const existing = state.knownSuppliers[person.id] || { networks: [], source: source || null, discoveredDay: setup.WorldState.currentDay() };
    if (networkId && !existing.networks.includes(networkId)) existing.networks.push(networkId);
    existing.source = existing.source || source || null;
    state.knownSuppliers[person.id] = existing;
    const network = networkId ? state.networks[networkId] : null;
    if (network && !network.contactIds.includes(person.id)) network.contactIds.push(person.id);
    if (setup.NPC && typeof setup.NPC.ensureKnowledge === "function") {
        const knowledge = setup.NPC.ensureKnowledge(person);
        knowledge.name = true;
        knowledge.nameLevel = Math.max(2, Number(knowledge.nameLevel) || 0);
    }
    return existing;
};

setup.Clandestine.supplierNetworks = function (person) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    return profile && profile.eligible ? profile.supplyNetworks.slice() : [];
};

setup.Clandestine.isSupplier = function (person) {
    return setup.Clandestine.supplierNetworks(person).length > 0;
};

setup.Clandestine.isKnownSupplier = function (person) {
    return Boolean(setup.Utils.isAdult(person) && setup.Clandestine.ensure().knownSuppliers[person.id]);
};

setup.Clandestine.primaryNetwork = function (person) {
    const networks = setup.Clandestine.supplierNetworks(person);
    if (!networks.length) return null;
    const state = setup.Clandestine.ensure();
    return networks.find(id => state.networks[id] && state.networks[id].discovered) || networks[0];
};

setup.Clandestine.relationFriendly = function (person) {
    return setup.NPC.isFriendlyRelation(person);
};

setup.Clandestine.conversationDisclosure = function (person) {
    if (!person || !setup.Utils.isAdult(person)) return "";
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible) return "";
    const day = setup.WorldState.currentDay();
    if (setup.Clandestine.isSupplier(person) && !setup.Clandestine.isKnownSupplier(person) && setup.Clandestine.relationFriendly(person)) {
        const networkId = setup.Clandestine.primaryNetwork(person);
        setup.Clandestine.discoverNetwork(networkId, "friendlyDisclosure", person);
        profile.revealed = true;
        profile.lastDisclosureDay = day;
        return setup.t(profile.hypocrisy ? "drugs.disclosure.hypocrite" : profile.stance === "ritual" ? "drugs.disclosure.ritual" : "drugs.disclosure.supplier");
    }
    if (profile.stance === "opposed" && setup.Drugs.substanceState().activeIntensity >= 30 && profile.lastDisclosureDay !== day) {
        profile.lastDisclosureDay = day;
        return setup.t("drugs.disclosure.opposed");
    }
    if (profile.stance === "ritual" && setup.Drugs.substanceState().totalDoses > 0 && profile.lastDisclosureDay !== day && setup.Clandestine.relationFriendly(person)) {
        profile.lastDisclosureDay = day;
        setup.Clandestine.discoverNetwork("ritualCircle", "ritualConversation", person);
        return setup.t("drugs.disclosure.ritualBelief");
    }
    if (setup.Drugs.isDesperateNPC(person) && setup.Drugs.inventoryDoseCount() > 0 && profile.lastNeedDay !== day) {
        profile.lastNeedDay = day;
        return setup.t("drugs.addict.disclosure");
    }
    if (setup.Drugs.isDesperateNPC(person) && setup.Drugs.inventoryDoseCount() < 1 && profile.lastVisibleDay !== day) {
        profile.lastVisibleDay = day;
        return setup.t("drugs.addict.visibleWithdrawal");
    }
    /* Only direct testimony after a genuine acquisition/use/withdrawal, and
     * only when the resident trusts the listener; no ambient omniscience. */
    if (setup.Clandestine.relationFriendly(person)
        && day - Number(profile.lastExperienceDisclosureDay || -100) >= 5) {
        let key = null;
        if (Number(profile.lastWithdrawalDay) > 0 && day - Number(profile.lastWithdrawalDay) <= 4)
            key = "drugs.npc.voice.withdrawal";
        else if (Number(profile.lastConsumedDay) > 0 && day - Number(profile.lastConsumedDay) <= 4)
            key = "drugs.npc.voice.afterDose";
        else if (Number(profile.lastWitnessedStrainDay) > 0 && day - Number(profile.lastWitnessedStrainDay) <= 5)
            key = "drugs.npc.voice.family";
        if (key) {
            profile.lastExperienceDisclosureDay = day;
            return setup.t(key);
        }
    }
    return "";
};
