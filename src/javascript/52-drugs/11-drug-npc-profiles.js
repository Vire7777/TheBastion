"use strict";

/* SOUPIR: The Bastion — adult NPC substance-use profiles. */
setup.Drugs = setup.Drugs || {};

setup.Drugs.profileSeed = function (person, salt) {
    return setup.Utils.stringHash(`${person.id}:${salt}`) % 100;
};

setup.Drugs.makeNPCProfile = function (person) {
    if (!person || !setup.Utils.isAdult(person) || (setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person))) {
        return { version: setup.Drugs.NPC_PROFILE_VERSION, eligible: false, stance: "protected", use: "none", dependence: 0, supplyNetworks: [], hypocrisy: false };
    }
    const occupation = String(person.occupation || "");
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const useRoll = setup.Drugs.profileSeed(person, "drug-use");
    const stanceRoll = setup.Drugs.profileSeed(person, "drug-stance");
    const dark = traits.some(trait => ["greedy", "opportunistic", "manipulative", "secretive", "selfish"].includes(trait));
    let stance = "neutral";
    if (["guard", "official", "adviser", "clerk"].includes(occupation)) stance = stanceRoll < 62 ? "opposed" : "restricted";
    else if (["medic", "pharmacist", "orderly"].includes(occupation)) stance = "medical";
    else if (["priest", "preacher"].includes(occupation)) stance = stanceRoll < 46 ? "ritual" : (stanceRoll < 70 ? "opposed" : "neutral");
    else if (traits.includes("superstitious") && stanceRoll < 28) stance = "ritual";
    else if (traits.includes("disciplined") && stanceRoll < 35) stance = "opposed";

    let use = "none";
    let dependence = 0;
    if (["dealer", "smuggler", "fence"].includes(occupation)) use = useRoll < 28 ? "coping" : (useRoll < 42 ? "occasional" : "none");
    else if (stance === "ritual" && useRoll < 60) use = "ritual";
    else if (useRoll < 7) use = "dependent";
    else if (useRoll < 16) use = "coping";
    else if (useRoll < 28) use = "occasional";
    else if (useRoll >= 96) use = "recovering";
    if (use === "dependent") dependence = 58 + (setup.Drugs.profileSeed(person, "drug-dependence") % 38);
    else if (use === "coping") dependence = 20 + (setup.Drugs.profileSeed(person, "drug-dependence") % 35);
    else if (["occasional", "ritual"].includes(use)) dependence = 4 + (setup.Drugs.profileSeed(person, "drug-dependence") % 20);
    else if (use === "recovering") dependence = 30 + (setup.Drugs.profileSeed(person, "drug-dependence") % 35);

    const supplyNetworks = [];
    if (occupation === "dealer") supplyNetworks.push("streetDealers", "lowerBar");
    if (["smuggler", "fence"].includes(occupation)) supplyNetworks.push("streetDealers");
    if (["myceliumWorker", "chemist", "rondeCutter"].includes(occupation) && setup.Drugs.profileSeed(person, "press-supply") < 18) supplyNetworks.push("pressDiversion");
    if (["pharmacist", "orderly", "medic"].includes(occupation) && setup.Drugs.profileSeed(person, "infirmary-supply") < 12) supplyNetworks.push("infirmaryLeak");
    if (stance === "ritual" && ["priest", "preacher"].includes(occupation) && setup.Drugs.profileSeed(person, "ritual-supply") < 62) supplyNetworks.push("ritualCircle");
    const hypocrisy = ["guard", "official", "adviser", "clerk"].includes(occupation) && stance === "opposed" && dark && setup.Drugs.profileSeed(person, "drug-hypocrisy") < 34;
    if (hypocrisy) supplyNetworks.push("officialProtection");

    return {
        version: setup.Drugs.NPC_PROFILE_VERSION,
        eligible: true,
        stance,
        use,
        dependence,
        supplyNetworks: [...new Set(supplyNetworks)],
        hypocrisy,
        revealed: false,
        lastDisclosureDay: 0,
        lastNeedDay: 0,
        lastVisibleDay: 0
    };
};

setup.Drugs.ensureNPCProfile = function (person) {
    if (!person) return null;
    if (!person.drugProfile || Number(person.drugProfile.version) !== setup.Drugs.NPC_PROFILE_VERSION) {
        person.drugProfile = setup.Drugs.makeNPCProfile(person);
    }
    /* Hard invariants: minors and standalone special residents never participate in drug use, dealing or ritual use. */
    if (!setup.Utils.isAdult(person) || (setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person))) {
        person.drugProfile.eligible = false;
        person.drugProfile.stance = "protected";
        person.drugProfile.use = "none";
        person.drugProfile.dependence = 0;
        person.drugProfile.supplyNetworks = [];
        person.drugProfile.hypocrisy = false;
    }
    return person.drugProfile;
};

setup.Drugs.ensureNPCProfiles = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const population = setup.NPC.ensurePopulation();
    population.forEach(person => setup.Drugs.ensureNPCProfile(person));

    /* Keep the systemic roles reachable in every generated Bastion.  The exact
       people still vary with the seeded population, but a world with religious
       workers should not accidentally contain no ritual advocate at all, and a
       drug system without a single dependent adult would be narratively inert. */
    const adults = population.filter(person => person && setup.Utils.isAdult(person)
        && !(setup.NPC && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
    if (!adults.some(person => person.drugProfile && person.drugProfile.stance === "ritual")) {
        const ritualist = adults.find(person => ["priest", "preacher"].includes(person.occupation))
            || adults.find(person => Array.isArray(person.traits) && person.traits.includes("superstitious"));
        if (ritualist) {
            ritualist.drugProfile.stance = "ritual";
            if (ritualist.drugProfile.use === "none") ritualist.drugProfile.use = "ritual";
            if (!ritualist.drugProfile.supplyNetworks.includes("ritualCircle")) ritualist.drugProfile.supplyNetworks.push("ritualCircle");
        }
    }
    if (!adults.some(person => person.drugProfile && person.drugProfile.use === "dependent")) {
        const dependent = adults.find(person => !["priest", "preacher", "medic"].includes(person.occupation)) || adults[0];
        if (dependent) {
            dependent.drugProfile.use = "dependent";
            dependent.drugProfile.dependence = Math.max(68, Number(dependent.drugProfile.dependence) || 0);
        }
    }

    /* Every declared clandestine route must have at least one adult contact in
       every generated Bastion. Random profile rolls still decide most dealers,
       but an unlucky seed may not make an entire gameplay system unreachable. */
    const ensureNetworkSupplier = (networkId, occupations, configure) => {
        if (adults.some(person => person.drugProfile && person.drugProfile.supplyNetworks.includes(networkId))) return;
        let candidate = null;
        for (const occupation of occupations) {
            candidate = adults.find(person => person.occupation === occupation) || null;
            if (candidate) break;
        }
        if (!candidate) return;
        if (!candidate.drugProfile.supplyNetworks.includes(networkId)) candidate.drugProfile.supplyNetworks.push(networkId);
        if (typeof configure === "function") configure(candidate, candidate.drugProfile);
    };
    ensureNetworkSupplier("pressDiversion", ["myceliumWorker", "chemist", "rondeCutter"]);
    ensureNetworkSupplier("infirmaryLeak", ["orderly", "pharmacist", "medic"]);
    ensureNetworkSupplier("streetDealers", ["dealer", "smuggler", "fence", "vendor", "courier", "scavenger", "server"]);
    ensureNetworkSupplier("lowerBar", ["dealer", "smuggler", "fence", "server", "escort", "vendor", "courier"]);
    ensureNetworkSupplier("ritualCircle", ["priest", "preacher"], (_person, profile) => {
        profile.stance = "ritual";
        if (profile.use === "none") profile.use = "ritual";
    });
    ensureNetworkSupplier("officialProtection", ["guard", "official", "adviser", "clerk"], (_person, profile) => {
        profile.hypocrisy = true;
        profile.stance = "opposed";
    });
    return population;
};

setup.Drugs.npcCraving = function (person) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible || profile.dependence < 20) return 0;
    const daily = setup.Utils.stringHash(`${person.id}:${setup.WorldState.currentDay()}:craving`) % 46;
    const base = profile.use === "dependent" ? 46 : profile.use === "recovering" ? 32 : 18;
    return setup.Utils.clamp(base + daily + Math.floor(profile.dependence / 5), 0, 100);
};

setup.Drugs.isDesperateNPC = function (person) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    return Boolean(profile && profile.eligible && profile.dependence >= 55 && setup.Drugs.npcCraving(person) >= 78);
};
