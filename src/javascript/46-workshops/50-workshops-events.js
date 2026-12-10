"use strict";

/*
 * SOUPIR: The Bastion — Workshops
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.Workshops.revealClue = function (clueId) {
    const state = setup.Workshops.ensure();
    state.clues[clueId] = true;
    return setup.t(`workshops.clue.${clueId}`);
};

setup.Workshops.discoverSmallJob = function (jobId, sector) {
    const discovery = setup.Workshops.smallJobDiscovery();
    const id = String(jobId || "");
    if (!id
        || !discovery.pool.includes(id)
        || discovery.discovered.includes(id)
        || discovery.claimed.includes(id)) return false;
    discovery.discovered.push(id);
    discovery.sources[id] = String(sector || "observation");
    setup.Workshops.setResult("workshops.result.workDiscovery.small", {
        job: setup.t(`workshops.job.${id}.name`)
    }, "good");
    return true;
};

setup.Workshops.tryDiscoverSmallJob = function (sector) {
    if (!setup.Workshops.isOpen()) return false;
    const discovery = setup.Workshops.smallJobDiscovery();
    const candidates = discovery.pool.filter(id => (
        !discovery.discovered.includes(id) && !discovery.claimed.includes(id)
    ));
    if (candidates.length === 0) return false;
    const chance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(58)
        : 58;
    const found = setup.RNG && typeof setup.RNG.chance === "function"
        ? setup.RNG.chance(chance, "workshops-job-discovery")
        : setup.Utils.randomInt(1, 100) <= chance;
    if (!found) return false;
    const selected = setup.RNG && typeof setup.RNG.pick === "function"
        ? setup.RNG.pick(candidates, "workshops-job-discovery-selection")
        : setup.Utils.pick(candidates);
    return setup.Workshops.discoverSmallJob(selected, sector);
};

setup.Workshops.observeSector = function (sector) {
    if (!setup.Workshops.canObserveSector(sector)) return false;
    if (!setup.Workshops.canFit(30)) {
        setup.Workshops.setResult("workshops.result.tooLate", {}, "bad");
        setup.Workshops.refresh();
        return;
    }
    const sectorActivity = {
        forge: { intensity: "light", heat: "extreme" },
        furnaces: { intensity: "light", heat: "extreme" },
        metalwork: { intensity: "light", heat: "hot" },
        repair: { intensity: "light", heat: "warm" },
        nets: { intensity: "light", heat: "normal" },
        yard: { intensity: "light", heat: "normal" }
    }[sector] || { intensity: "light", heat: "normal" };
    const day = Number(setup.WorldState.currentDay());
    const activityResult = setup.Workshops.advance(30, sectorActivity, 1);
    if (activityResult && activityResult.interrupted) {
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: setup.t(`workshops.action.observe.${sector}`), showPay: false
        });
    }
    setup.Workshops.ensure().observedSectorDays[sector] = day;
    if (sector === "forge" && !(activityResult && activityResult.interrupted) && setup.StoryObjects) {
        const discovery = setup.StoryObjects.tryDiscover("observe", setup.WorldState.absoluteMinute());
        if (discovery) {
            setup.Workshops.setResult(discovery.key, {}, "neutral");
            setup.Workshops.refresh();
            return;
        }
    }
    if (setup.Workshops.tryDiscoverSmallJob(sector)) {
        setup.Workshops.refresh();
        return;
    }
    const key = setup.Utils.randomInt(1, 4);
    const clueChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(18)
        : 18;
    if (setup.Utils.randomInt(1, 100) <= clueChance) {
        const unknown = setup.Workshops.CLUES.filter(id => !setup.Workshops.ensure().clues[id]);
        if (unknown.length) {
            const clueId = setup.Utils.pick(unknown);
            setup.Workshops.revealClue(clueId);
            setup.Workshops.setResult("workshops.result.observeClue", { clue: setup.t(`workshops.clue.${clueId}`) }, "good");
            setup.Workshops.refresh();
            return;
        }
    }
    setup.Workshops.setResult(`workshops.result.observe.${sector}.${key}`, {}, "neutral");
    setup.Workshops.refresh();
};

setup.Workshops.incidentOptions = function (incident) {
    const map = {
        jammedBellows: ["intervene", "call", "leave"],
        quenchSpill: ["warn", "contain", "leave"],
        missingTools: ["search", "accuse", "leave"],
        urgentOrder: ["help", "refuse"],
        injuredWorker: ["treat", "call", "exploit"],
        furnaceFlare: ["smother", "alarm", "flee"]
    };
    return map[incident] || ["leave"];
};

setup.Workshops.incidentSettings = function (incident, choice) {
    const settings = {
        jammedBellows: {
            intervene: { action: "repair", difficulty: 10, skills: ["metalworking", "strength", "mechanics"], good: true, risk: "forge" },
            call: { action: "persuade", difficulty: 3, skills: ["persuasion", "oratory"], good: true },
            leave: { automatic: "neutral" }
        },
        quenchSpill: {
            warn: { action: "warn", difficulty: 2, skills: ["observation", "oratory"], good: true },
            contain: { action: "containSpill", difficulty: 10, skills: ["agility", "mechanics", "fireHandling"], good: true, risk: "repair" },
            leave: { automatic: "neutral" }
        },
        missingTools: {
            search: { action: "investigate", difficulty: 8, skills: ["observation", "scavenging"], good: true },
            accuse: { action: "intimidate", difficulty: 10, skills: ["intimidation", "combat"], hostile: true },
            leave: { automatic: "neutral" }
        },
        urgentOrder: {
            help: { action: "urgentWork", difficulty: 9, skills: ["metalworking", "fireHandling", "crafting"], good: true, risk: "forge" },
            refuse: { automatic: "neutral" }
        },
        injuredWorker: {
            treat: { action: "firstAid", difficulty: 9, skills: ["medicine", "agility", "willpower"], good: true },
            call: { action: "callHelp", difficulty: 2, skills: ["oratory", "persuasion"], good: true },
            exploit: { action: "steal", difficulty: 13, skills: ["stealth", "streetwise"], hostile: true }
        },
        furnaceFlare: {
            smother: { action: "fireControl", difficulty: 14, skills: ["fireHandling", "willpower", "crafting"], good: true, risk: "forge" },
            alarm: { action: "alarm", difficulty: 3, skills: ["oratory", "fireHandling"], good: true },
            flee: { automatic: "neutral" }
        }
    };
    return settings[incident] && settings[incident][choice] ? settings[incident][choice] : { automatic: "neutral" };
};

setup.Workshops.incidentActor = function (incident) {
    const state = setup.Workshops.ensure();
    const assigned = setup.Careers.resolveWorker(state.activeIncidentActorId);
    if (assigned && (!state.activeIncidentId || state.activeIncidentId === incident)) return assigned;
    const person = setup.Careers.selectIncidentActor({
        locationId: setup.Workshops.LOCATION_ID,
        occupations: setup.Workshops.WORK_OCCUPATIONS,
        seed: `workshops:${setup.WorldState.currentDay()}:${incident}:${state.lastIncident || "none"}`
    });
    state.activeIncidentId = incident;
    state.activeIncidentActorId = person ? person.id : null;
    return person;
};

setup.Workshops.finishIncidentActor = function (person) {
    const state = setup.Workshops.ensure();
    state.lastIncidentActorId = person ? person.id : state.activeIncidentActorId || null;
    state.activeIncidentId = null;
    state.activeIncidentActorId = null;
};

setup.Workshops.resolveIncident = function (incident, choice) {
    const setting = setup.Workshops.incidentSettings(incident, choice);
    const witness = setup.Workshops.incidentActor(incident);
    setup.Workshops.advance(30, { intensity: "moderate", heat: ["jammedBellows", "furnaceFlare"].includes(incident) ? "hot" : "warm", skills: setting.skills }, 2);
    if (setting.automatic) {
        if (witness) setup.Workshops.changeRelation(witness, { familiarity: 1 });
        setup.Workshops.setResult(`workshops.result.incident.${incident}.${choice}`, { person: witness ? setup.World.encounterName(witness) : setup.t("workshops.unknownEmployer") }, "neutral");
        setup.Workshops.finishIncidentActor(witness);
        setup.GameModal.close({ silent: true });
        setup.Workshops.refresh();
        return;
    }
    const resolution = setup.InteractionResolution.resolve(witness, {
        action: setting.action,
        context: setting.risk ? "work" : "social",
        difficulty: setting.difficulty,
        baseModifier: setup.Workshops.baseWorkModifier(setting.action),
        skills: setting.skills,
        professionalStanding: Math.max(setup.Workshops.ensure().forgeCareer.standing, setup.Workshops.ensure().repairCareer.standing),
        randomRange: 6,
        threshold: 0,
        slope: 2
    });
    let tone = resolution.success ? "good" : resolution.outcome === "partial" ? "neutral" : "bad";
    if (resolution.success && setting.good) {
        setup.Workshops.changeRelation(witness, { familiarity: 3, trust: 2, respect: 3 });
        if (incident === "urgentOrder") setup.Economy.credit(2);
        if (incident === "missingTools" && choice === "search") setup.Workshops.revealClue("stolenAlloy");
        if (incident === "injuredWorker" && choice === "treat") setup.Workshops.revealClue("unsafeParts");
    } else if (setting.hostile && resolution.success) {
        setup.Inventory.grantReward("salvagedMetal", { source: "workshopIncident", silent: true });
        setup.Workshops.changeRelation(witness, { familiarity: 3, trust: -2, respect: -1 });
    } else if (!resolution.success) {
        setup.Workshops.changeRelation(witness, { familiarity: 2, affinity: -1, trust: -2, respect: -2 });
    }
    const injury = setting.risk ? setup.Workshops.maybeInjure(resolution.outcome, setting.risk, setting.difficulty, setting.skills) : null;
    setup.Workshops.setResult(`workshops.result.incident.${incident}.${choice}.${resolution.outcome}`, {
        person: witness ? setup.World.encounterName(witness) : setup.t("workshops.unknownEmployer"),
        injury: injury ? (setup.Survival ? setup.Survival.injuryResultText(injury) : setup.t(`workshops.injury.${injury.type}`)) : ""
    }, injury ? "bad" : tone);
    if (injury && setup.Survival) setup.Survival.decorateResultWithInjury(setup.Workshops.ensure(), injury);
    // Named workshop casualty enters the same fact/status ledger as future
    // investigations. This is NOT a special-case story or scripted witness.
    if (incident === "injuredWorker" && witness && setup.NPCLife) {
        setup.EventLedger.emit({
            id: `workshops:injured:${witness.id}:${setup.WorldState.absoluteMinute()}`,
            source: "population", family: "workshops", type: "injuredWorker",
            actorIds: [witness.id], witnessIds: [witness.id],
            knownTo: ["player"],
            npcFacts: [{ personId: witness.id, tag: "injuredAtWork", status: "injured",
                untilDay: setup.WorldState.currentDay() + 6 }],
            perceptions: { player: { key: "workshops.incident.injuredWorker.title" } }
        });
    }
    setup.Workshops.finishIncidentActor(witness);
    setup.GameModal.close({ silent: true });
    setup.Workshops.refresh();
};

setup.Workshops.salvageSearch = function () {
    if (!setup.Workshops.canFit(45)) return;
    setup.Workshops.advance(45, { intensity: "moderate", heat: "warm", skills: ["scavenging", "appraisal"] }, 1);
    const resolution = setup.InteractionResolution.resolve(setup.Utils.pick(setup.Workshops.presentWorkers()), {
        action: "scavengeWorkshop",
        context: "physical",
        difficulty: 6,
        includeRelation: false,
        includeAppearance: false,
        skills: ["scavenging", "observation"],
        randomRange: 7,
        threshold: 0,
        slope: 2
    });
    if (resolution.success) {
        const item = setup.Utils.pick(["salvagedMetal", "wire", "scrapCloth"]);
        const reward = setup.Inventory.grantReward(item, { source: "workshopSalvage", silent: true });
        setup.Workshops.ensure().salvageFinds += 1;
        setup.Workshops.setResult("workshops.result.salvage.success", { item: setup.t(`item.${item}`) }, "good");
    } else {
        setup.Workshops.setResult(`workshops.result.salvage.${resolution.outcome}`, {}, resolution.outcome === "partial" ? "neutral" : "bad");
    }
    setup.Workshops.refresh();
};
