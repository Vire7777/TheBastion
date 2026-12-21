"use strict";

/* SOUPIR: The Bastion — v0.3.94 city-wide crises.
 *
 * Every few weeks the whole Bastion goes through a crisis that nobody, the
 * player included, can avoid:
 *  - water:  the great cistern cracks; water is scarce and dear, the poor go dry;
 *  - fever:  the grey cough; medicine is scarce, crowds spread it, houses are boarded up;
 *  - cold:   the black cold; food and fuel are dear, a cold night in a bad home hurts;
 *  - riot:   days of anger; the Council granary is stormed, the guard charges.
 * A crisis is announced by street rumour the day before, then lasts several
 * days. It moves the real economy (prices and availability), drains residents'
 * own stocks (which feeds the existing Council petitions), kills a few of the
 * weakest residents, and puts the player in front of two hard choices. The
 * aftermath names the dead and the consequences of what the player chose.
 * Scenes are queued and open as forced contextual events, never in the middle
 * of another scene.
 */
setup.CityCrises = setup.CityCrises || {};

(function () {
    const CC = setup.CityCrises;
    const clamp = (value, min, max) => setup.Utils.clamp(Number(value) || 0, min, max);
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const hour = () => Number(setup.WorldState.clock().hour) || 0;
    const roll = chance => setup.Utils.randomInt(1, 100) <= chance;
    const between = (range) => setup.Utils.randomInt(range[0], range[1]);
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance) : chance;
    const person = id => (id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null);
    const nameOf = who => (who && setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(who) : (who && who.name) || setup.t("ui.unknown"));
    const tokens = () => setup.Economy.tokens();
    const supply = id => Number(setup.Economy.supply(id)) || 0;
    const takeSupply = (id, amount) => setup.Economy.setSupply(id, Math.max(0, supply(id) - amount));
    const advance = minutes => {
        if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(minutes, { source: "social", spontaneousOpportunity: false });
    };
    const districtRep = (locationId, amount, reason) => {
        if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(locationId, amount, reason);
    };
    const bastionRep = (amount, reason) => {
        if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(amount, reason);
    };
    const hope = (amount, reason) => {
        if (setup.BastionHope && typeof setup.BastionHope.change === "function") setup.BastionHope.change(amount, reason);
    };
    const relate = (who, change) => {
        if (who && setup.Reputation && setup.Reputation.individual) setup.Reputation.individual.change(who, change);
    };
    const injure = (min, max, source) => {
        if (setup.Survival && typeof setup.Survival.addInjury === "function")
            setup.Survival.addInjury("bruise", adverse(setup.Utils.randomInt(min, max)), { source, bodyPart: setup.Utils.pick(["torso", "head", "arms", "legs"]) });
    };
    const resolve = (action, difficulty, skills, context) => setup.InteractionResolution.resolve(null, {
        action, context: context || "physical", difficulty, baseModifier: 0,
        includeRelation: false, includeAppearance: false, includeReputation: false,
        skills, randomRange: 8, threshold: 0, slope: 1.4, locationId: setup.WorldState.locationId()
    });
    /* Water or food handed over in a scene goes into the bag, or is consumed on
       the spot when the bag is full: a crisis does not hand out free capacity. */
    const receive = (resource, amount) => {
        const added = setup.Inventory.addSupply(resource, amount, { allowPartial: true, silent: true });
        const extra = amount - added;
        if (extra > 0 && resource === "waterFlasks") setup.PlayerState.setThirst(clamp(setup.PlayerState.thirst() - 30 * extra, 0, 100));
        if (extra > 0 && resource === "foodRations") setup.PlayerState.setHunger(clamp(setup.PlayerState.hunger() - 30 * extra, 0, 100));
        return amount;
    };

    CC.EVENT_ID = "city_crisis";
    CC.KINDS = Object.freeze(["water", "fever", "cold", "riot", "ashstorm", "ironEater", "locusts", "rondes", "hornets", "vipers", "weavers"]);
    /* Creatures of the bestiary come less often than the Bastion's own crises. */
    CC.WEIGHTS = Object.freeze({ water: 5, fever: 5, cold: 5, riot: 5, ashstorm: 5,
        ironEater: 3, locusts: 3, rondes: 3, hornets: 3, vipers: 3, weavers: 3 });
    CC.FIRST_DAY = 9;
    CC.GAP_DAYS = Object.freeze([10, 16]);
    CC.DAILY_CHANCE = 18;
    CC.SCENE_HOURS = Object.freeze([7, 22]);
    CC.CROWDED = Object.freeze([3, 4, 5, 9, 10]);
    CC.RIOT_STREETS = Object.freeze([4, 7, 10, 11]);
    /* duration in days; impacts on the shared economy; planned deaths among the
       weakest residents; the two scenes and where they can happen (null: anywhere). */
    CC.DEFS = Object.freeze({
        water: { duration: [6, 8], impacts: { water: 3, social: 1 }, deaths: [0, 2], cause: "thirst",
            scenes: { queue: [4, 10], thirsty: null } },
        fever: { duration: [8, 11], impacts: { medicine: 3, social: 1, food: 1 }, deaths: [1, 4], cause: "fever",
            scenes: { boarded: [10, 4, 9], remedy: [4, 10] } },
        cold: { duration: [5, 7], impacts: { food: 2, materials: 2, tools: 1 }, deaths: [1, 3], cause: "cold",
            scenes: { child: [10, 4], planks: [10, 8, 7] } },
        riot: { duration: [3, 4], impacts: { social: 3, food: 2 }, deaths: [0, 2], cause: "riot",
            scenes: { granary: [4, 7, 10], names: [1, 4, 10, 11] },
            hazard: { locations: [4, 7, 10, 11], perHour: 2, injury: [10, 22], stress: 8, notice: "charge" } },
        ashstorm: { duration: [5, 7], impacts: { water: 1, food: 1, materials: 1, medicine: 1, social: 1 }, deaths: [1, 3], cause: "ash",
            scenes: { lost: [4, 10, 1, 2], masks: [4] },
            effects: { expeditionPenalty: 12, warning: [2, 4] } },
        ironEater: { duration: [3, 5], impacts: { tools: 3, materials: 2 }, deaths: [0, 0], cause: "accident",
            scenes: { racks: [8] },
            effects: { closed: ["workshops:forge", "workshops:repair"], warning: [8, 4],
                price: { workshopOrders: 1.5, workshopServices: 1.4, housingWorkshops: 1.3 } } },
        locusts: { duration: [4, 6], impacts: { food: 3, social: 1 }, deaths: [1, 3], cause: "hunger", drain: "food",
            scenes: { swarm: [4, 7, 9, 5] },
            effects: { warning: [4, 7, 9], quota: { insectRations: -1 },
                price: { restaurantMeals: 1.5, insectRations: 1.4, warehouseRequisitions: 1.3 } } },
        rondes: { duration: [3, 5], impacts: { medicine: 2, drugs: 2, materials: 1 }, deaths: [0, 1], cause: "acid",
            scenes: { galleries: [6] },
            effects: { closed: ["mycelium:press", "mycelium:cutter"], warning: [6, 3], price: { infirmaryTreatments: 1.3 } } },
        hornets: { duration: [4, 6], impacts: { medicine: 3, social: 1 }, deaths: [1, 2], cause: "stings",
            scenes: { nests: [10] },
            effects: { warning: [3, 10, 4], price: { infirmaryTreatments: 1.4 } },
            hazard: { locations: [10, 4, 12], perHour: 2, injury: [6, 14], stress: 4, notice: "stung" } },
        vipers: { duration: [3, 5], impacts: { food: 2, social: 1 }, deaths: [0, 2], cause: "bite", drain: "food",
            scenes: { hunt: [5] },
            effects: { closed: ["insects:works"], warning: [5, 9], price: { insectRations: 1.5, restaurantMeals: 1.2 } },
            hazard: { locations: [5, 10], perHour: 1, injury: [10, 20], stress: 6, notice: "bitten" } },
        weavers: { duration: [3, 5], impacts: { food: 1, materials: 2, tools: 1 }, deaths: [0, 0], cause: "accident",
            scenes: { webs: [7] },
            effects: { closed: ["warehouses:work"], warning: [7, 9], price: { warehouseRequisitions: 1.5, restaurantMeals: 1.1 } } }
    });
    CC.TOPIC = Object.freeze({ water: "water", fever: "medicine", cold: "food", riot: "politics", ashstorm: "weather",
        ironEater: "economy", locusts: "food", rondes: "mycelium", hornets: "medicine", vipers: "food", weavers: "economy" });
    /* Masks against the ash and the cough. */
    CC.MASK_PRICE = 15;
    CC.maskFactor = function () {
        if (setup.Inventory.isEquipped("sealedRespirator")) return 0.3;
        if (setup.Inventory.isEquipped("ashFilterMask")) return 0.6;
        return CC.state().clothDays > 0 ? 0.75 : 1;
    };
    CC.effects = function () {
        const kind = CC.activeKind();
        return kind ? CC.DEFS[kind].effects || null : null;
    };
    /* Fewer dead on Easy, more on Hard and Impossible. */
    CC.DEATH_SCALE = Object.freeze({ easy: 0.5, medium: 1, hard: 1.4, impossible: 1.8 });

    CC.defaultState = () => ({ active: null, history: [], nextEligibleDay: 0, lastDailyDay: 0,
        warmNights: 0, exposureMinutes: 0, clothDays: 0, followUp: null, sabotages: {}, pending: [], marks: { cruel: 0, kind: 0 } });

    /* Account-wide achievements (10-core/19-achievements.js) for what the player lives through. */
    CC.achievement = function (name) {
        if (name && setup.Achievements && typeof setup.Achievements.noteFlag === "function") setup.Achievements.noteFlag(name);
    };

    CC.state = function () {
        const s = setup.WorldState.section("cityCrisesState", CC.defaultState());
        s.history = Array.isArray(s.history) ? s.history : [];
        s.pending = Array.isArray(s.pending) ? s.pending : [];
        s.marks = s.marks && typeof s.marks === "object" ? s.marks : { cruel: 0, kind: 0 };
        s.nextEligibleDay = Number(s.nextEligibleDay) || 0;
        s.lastDailyDay = Number(s.lastDailyDay) || 0;
        s.warmNights = Number(s.warmNights) || 0;
        s.exposureMinutes = Number(s.exposureMinutes) || 0;
        s.clothDays = Number(s.clothDays) || 0;
        s.followUp = CC.DEFS[s.followUp] ? s.followUp : null;
        s.sabotages = s.sabotages && typeof s.sabotages === "object" ? s.sabotages : {};
        if (s.active && (!s.active.kind || !CC.DEFS[s.active.kind])) s.active = null;
        return s;
    };
    CC.active = () => CC.state().active;
    CC.activeKind = () => { const a = CC.active(); return a && a.phase === "active" ? a.kind : null; };
    CC.isActive = kind => CC.activeKind() === kind;

    /* Every step of a crisis reaches the street and the gazette. */
    CC.publish = function (crisis, step, options) {
        if (!setup.Rumours || typeof setup.Rumours.publishFact !== "function") return null;
        const o = options || {};
        return setup.Rumours.publishFact(Object.assign({ id: `${crisis.id}:${step}`, source: "cityCrisis",
            topics: ["social", CC.TOPIC[crisis.kind] || "social"], valence: -1, scope: "bastion",
            reliability: "confirmed", truth: "confirmed", gazetteVisibility: o.gazetteKey ? 1 : 0, recordPublication: false }, o));
    };

    /* ---------- who the crisis may kill ---------- */

    CC.protectedPerson = function (who) {
        if (!who || who.alive === false || Number(who.age) < 18) return true;
        if (setup.BurnerPopulation && typeof setup.BurnerPopulation.occupationProtected === "function"
            && setup.BurnerPopulation.occupationProtected(who)) return true;
        if (who.state && (who.state.departedFromBastion || who.state.expeditionAwayId || who.state.investigationMissing)) return true;
        if (setup.DrugPredation && typeof setup.DrugPredation.isPlayerSupervisor === "function" && setup.DrugPredation.isPlayerSupervisor(who)) return true;
        const housing = setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : {};
        if ([housing.roommateId, housing.doctorId, housing.landlordId].includes(who.id)) return true;
        const rel = who.playerRelation || {};
        // The people the player really lives with are not killed off-screen.
        if ((Number(rel.familiarity) || 0) >= 40 || rel.romance || rel.partner) return true;
        return false;
    };

    CC.victims = function (kind) {
        const people = (setup.NPC.ensurePopulation() || []).filter(p => !CC.protectedPerson(p));
        const weakness = p => {
            let score = Number(p.age) >= 60 ? 40 + Number(p.age) - 60 : 0;
            if (setup.NPCEconomy) {
                if (kind === "water" && setup.NPCEconomy.stock(p, "water") <= 0) score += 25;
                if (kind !== "water" && setup.NPCEconomy.stock(p, "food") <= 0) score += 15;
            }
            if (kind === "riot" && Number(p.age) < 45 && Number(p.homeLocation) === 10) score += 30;
            return score + setup.Utils.randomInt(0, 20);
        };
        return people.map(p => ({ p, w: weakness(p) })).filter(x => x.w >= 25)
            .sort((a, b) => b.w - a.w).map(x => x.p);
    };

    CC.kill = function (crisis, who, cause) {
        if (!who || who.alive === false) return false;
        if (!setup.NPCState || typeof setup.NPCState.markDead !== "function") return false;
        if (!setup.NPCState.markDead(who, cause)) return false;
        crisis.deaths.push({ id: who.id, name: nameOf(who), day: day(), cause });
        hope(-1, `crisis:${crisis.kind}:death`);
        CC.publish(crisis, `death:${who.id}`, { key: `crises.${crisis.kind}.death`, gazetteKey: `crises.${crisis.kind}.death`,
            values: { name: nameOf(who), genders: { name: who.sex } }, topics: ["death", CC.TOPIC[crisis.kind] || "social"], importance: 6, durationDays: 4 });
        return true;
    };

    /* ---------- the crisis cycle ---------- */

    CC.pickKind = function () {
        const s = CC.state();
        const last = s.history.length ? s.history[s.history.length - 1].kind : null;
        const weights = Object.assign({}, CC.WEIGHTS);
        const bastionHope = setup.BastionHope && typeof setup.BastionHope.current === "function" ? setup.BastionHope.current() : 0;
        if (bastionHope <= -15) weights.riot += 10;
        if (setup.EconomicPressure && setup.EconomicPressure.score("food") >= 2) weights.riot += 10;
        if (last) weights[last] = 0;
        const total = Object.values(weights).reduce((a, b) => a + b, 0);
        let pick = setup.Utils.randomInt(1, total);
        for (const kind of CC.KINDS) {
            pick -= weights[kind];
            if (pick <= 0) return kind;
        }
        return "water";
    };

    CC.start = function (kind, options) {
        const s = CC.state();
        const settings = options || {};
        const def = CC.DEFS[kind];
        if (!def || s.active) return null;
        const today = day();
        const startDay = settings.immediate ? today : today + 1;
        const scale = CC.DEATH_SCALE[setup.Difficulty && setup.Difficulty.currentId ? setup.Difficulty.currentId() : "medium"] || 1;
        s.active = {
            id: `crisis:${kind}:${today}`, kind, announcedDay: today, startDay,
            endDay: startDay + between(def.duration) - 1,
            phase: settings.immediate ? "active" : "warning",
            plannedDeaths: Math.round(between(def.deaths) * scale),
            deaths: [], scenes: {}, lastSceneDay: 0, links: [], partner: false
        };
        CC.publish(s.active, "warning", { key: `crises.${kind}.rumour`, gazetteKey: `crises.${kind}.gazetteWarning`,
            importance: 8, durationDays: 2, reliability: "credible", truth: "confirmed" });
        if (settings.immediate) CC.activate(s.active);
        return s.active;
    };

    CC.activate = function (crisis) {
        crisis.phase = "active";
        hope(-3, `crisis:${crisis.kind}:start`);
        CC.queue({ scene: "announce", crisisId: crisis.id, kind: crisis.kind });
        CC.publish(crisis, "active", { key: `crises.${crisis.kind}.street`, gazetteKey: `crises.${crisis.kind}.gazette`,
            importance: 9, durationDays: 2 });
        crisis.lastNewsDay = day();
        if (crisis.kind === "ashstorm") CC.forceAsh();
        CC.applyEconomy(crisis);
    };

    /* A one-day influence refreshed every day keeps the crisis at full
       strength until it ends, then prices fall back the next day. */
    CC.applyEconomy = function (crisis) {
        if (!setup.EconomicPressure || typeof setup.EconomicPressure.addInfluence !== "function") return;
        setup.EconomicPressure.addInfluence({ id: `cityCrisis:${crisis.kind}`, source: "cityCrisis", kind: crisis.kind,
            startDay: day(), durationDays: 1, impacts: CC.DEFS[crisis.kind].impacts });
    };

    /* Residents feel it too: their own water or food runs out, which is what
       brings petitions to the Council and beggars to the player's door. */
    CC.drainResidents = function (crisis) {
        if (!setup.NPCEconomy || typeof setup.NPCEconomy.changeStock !== "function") return;
        const def = CC.DEFS[crisis.kind];
        const stock = crisis.kind === "water" ? "water" : ["cold", "riot"].includes(crisis.kind) ? "food" : def.drain || null;
        if (!stock) return;
        (setup.NPC.ensurePopulation() || []).forEach(p => {
            if (p && p.alive !== false && roll(30)) setup.NPCEconomy.changeStock(p, stock, -1);
        });
    };

    CC.dailyDeaths = function (crisis) {
        const remaining = crisis.plannedDeaths - crisis.deaths.length;
        if (remaining <= 0) return;
        const daysLeft = Math.max(1, crisis.endDay - day() + 1);
        // Spread the dead over the crisis instead of burying them all at once.
        if (!roll(Math.ceil(100 * remaining / daysLeft))) return;
        const victim = CC.victims(crisis.kind)[0];
        if (victim) CC.kill(crisis, victim, CC.DEFS[crisis.kind].cause);
    };

    CC.dailyPlayer = function (crisis) {
        const s = CC.state();
        if (crisis.kind === "fever" || crisis.kind === "ashstorm") {
            // Yesterday's crowds (or yesterday's ash) decide tonight's lungs.
            const hours = s.exposureMinutes / 60;
            s.exposureMinutes = 0;
            const factor = CC.maskFactor();
            if (s.clothDays > 0) s.clothDays -= 1;
            if (setup.Survival.currentIllness()) return;
            const chance = Math.round((crisis.kind === "fever" ? 4 + Math.min(18, Math.floor(hours * 2)) : 2 + Math.min(24, Math.floor(hours * 3))) * factor);
            if (roll(adverse(chance))) {
                setup.Survival.startIllness(crisis.kind === "fever" ? "greyCough" : "ashLung", { source: "cityCrisis",
                    severity: setup.Utils.randomInt(18, 32), remainingSleeps: setup.Utils.randomInt(3, 5) });
                CC.queue({ scene: "caught", crisisId: crisis.id, kind: crisis.kind });
                if (crisis.kind === "ashstorm") CC.achievement("ashLung");
            }
        }
        if (crisis.kind === "locusts" && supply("foodRations") > 0 && roll(adverse(25))) {
            takeSupply("foodRations", 1);
            CC.queue({ scene: "eaten", crisisId: crisis.id, kind: crisis.kind });
        }
        if (crisis.kind === "cold") {
            const housing = setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : { type: "none" };
            const heating = setup.Housing && typeof setup.Housing.effectiveLevel === "function" ? setup.Housing.effectiveLevel("heating") : 0;
            if (s.warmNights > 0) { s.warmNights -= 1; return; }
            /* With the sun lost behind the ash, a single stove no longer holds the night. */
            if (housing.type !== "none" && heating >= 2) return;
            const outside = housing.type === "none";
            const stove = !outside && heating >= 1;
            setup.PlayerState.setHealth(clamp(setup.PlayerState.health() - (outside ? 9 : stove ? 1 : 4), 0, 100));
            setup.PlayerState.adjustStress(outside ? 10 : stove ? 2 : 5);
            if (!setup.Survival.currentIllness() && roll(adverse(outside ? 40 : stove ? 5 : 15))) {
                setup.Survival.startIllness("chill", { source: "cityCrisis", severity: setup.Utils.randomInt(14, 24), remainingSleeps: setup.Utils.randomInt(2, 3) });
            }
            if (outside || (!stove && roll(35))) CC.queue({ scene: "night", crisisId: crisis.id, kind: crisis.kind, outside });
        }
    };

    CC.finishCrisis = function (crisis) {
        const s = CC.state();
        // What the player did comes back now.
        crisis.links.forEach(link => {
            const who = person(link.personId);
            if (link.kind === "refusedWater" && roll(adverse(45))) {
                link.died = true;
                if (who) relate(who, { affinity: -20, trust: -15, resentment: 25 });
            }
            if (link.kind === "boarded" && roll(adverse(60))) link.died = true;
            if (link.kind === "child" && roll(adverse(link.chance))) link.died = true;
            if (link.kind === "sentRondes" && roll(adverse(40))) {
                link.died = true;
                if (who) CC.kill(crisis, who, "acid");
                CC.achievement("sentRondes");
            }
        });
        const dead = crisis.deaths.slice();
        if (dead.length >= 3) hope(-2, `crisis:${crisis.kind}:toll`);
        if (crisis.partner && dead.length) {
            districtRep(10, -3, "crisisCharlatanRemembered");
            bastionRep(-1, "crisisCharlatanRemembered");
        }
        CC.publish(crisis, "after", { key: `crises.${crisis.kind}.afterStreet`, gazetteKey: `crises.${crisis.kind}.afterGazette`,
            values: { count: dead.length }, importance: 9, durationDays: 6 });
        s.history.push({ kind: crisis.kind, startDay: crisis.startDay, endDay: crisis.endDay, deaths: dead.length });
        if (s.history.length > 20) s.history.shift();
        /* The toll is in the gazette; a scene only comes when the player's own choices come back. */
        const links = crisis.links.filter(l => l.died || (l.kind === "partner" && dead.length)).map(l => ({ kind: l.kind, name: l.name }));
        if (links.length) CC.queue({ scene: "aftermath", crisisId: crisis.id, kind: crisis.kind, deaths: dead.map(d => d.name), links });
        s.active = null;
        s.warmNights = 0;
        s.exposureMinutes = 0;
        s.clothDays = 0;
        s.nextEligibleDay = day() + between(CC.GAP_DAYS);
        /* The ash does not always settle: what stays aloft steals the sun. */
        if (crisis.kind === "ashstorm" && roll(50)) { s.followUp = "cold"; s.nextEligibleDay = day() + between([2, 4]); }
        return dead;
    };

    CC.daily = function () {
        const s = CC.state();
        const today = day();
        if (!setup.WorldState.hasSeenMap()) return;
        if (!s.nextEligibleDay) {
            const id = setup.Difficulty && setup.Difficulty.currentId ? setup.Difficulty.currentId() : "medium";
            s.nextEligibleDay = CC.FIRST_DAY + (id === "easy" ? 4 : id === "impossible" ? -2 : 0);
        }
        // Stale scenes from a previous day never pile up.
        s.pending = s.pending.filter(p => p.scene === "aftermath" || today - Number(p.day) <= 1);
        CC.watchSabotage();
        const crisis = s.active;
        if (!crisis) {
            if (s.followUp && today >= s.nextEligibleDay) {
                const next = s.followUp;
                s.followUp = null;
                CC.start(next, { followUp: true });
            } else if (today >= s.nextEligibleDay && roll(adverse(CC.DAILY_CHANCE))) CC.start(CC.pickKind());
            return;
        }
        if (crisis.phase === "warning") {
            if (today >= crisis.startDay) CC.activate(crisis);
            return;
        }
        if (today > crisis.endDay) {
            CC.finishCrisis(crisis);
            return;
        }
        CC.applyEconomy(crisis);
        if (crisis.kind === "ashstorm") CC.forceAsh();
        if (today - Number(crisis.lastNewsDay || crisis.startDay) >= 2 && today < crisis.endDay) {
            crisis.lastNewsDay = today;
            CC.publish(crisis, "progress", { key: `crises.${crisis.kind}.progressStreet`, gazetteKey: `crises.${crisis.kind}.progressGazette`,
                values: { count: crisis.deaths.length, days: crisis.endDay - today + 1 }, importance: 9, durationDays: 2 });
        }
        CC.drainResidents(crisis);
        CC.dailyDeaths(crisis);
        CC.dailyPlayer(crisis);
    };

    /* Per time step: crowds during an epidemic, a cold that eats calories,
       charges of the guard during a riot. */
    CC.onTimeStep = function (minutes) {
        const kind = CC.activeKind();
        if (!kind || !(minutes > 0)) return;
        const survival = setup.Survival.ensure({ skipRecovery: true });
        if (survival.sleeping || survival.expeditionNeedsPaused) return;
        const location = setup.WorldState.locationId();
        const s = CC.state();
        if (kind === "fever" && CC.CROWDED.includes(location)) s.exposureMinutes += minutes;
        if (kind === "cold") setup.PlayerState.setHunger(clamp(setup.PlayerState.hunger() + 0.16 * minutes / 15, 0, 100));
        if (kind === "ashstorm" && CC.outdoors()) {
            s.exposureMinutes += minutes;
            setup.PlayerState.setThirst(clamp(setup.PlayerState.thirst() + 0.2 * minutes / 15 * CC.maskFactor(), 0, 100));
            if (!setup.BastionWeather || !setup.BastionWeather.is("ash")) CC.forceAsh();
        }
        const hazard = CC.DEFS[kind].hazard;
        if (hazard && hazard.locations.includes(location) && hour() >= 8 && hour() < 20) {
            const crisis = CC.active();
            if (crisis.charged === day()) return;
            if (roll(adverse(Math.max(1, Math.round(hazard.perHour * minutes / 60))))) {
                crisis.charged = day();
                injure(hazard.injury[0], hazard.injury[1], `cityCrisis:${kind}`);
                setup.PlayerState.adjustStress(hazard.stress);
                CC.queue({ scene: hazard.notice, crisisId: crisis.id, kind });
                CC.achievement({ bitten: "viperBite", stung: "hornetSting" }[hazard.notice]);
            }
        }
    };

    /* ---------- the ash, closed workplaces, the Root's sabotages ---------- */

    CC.outdoors = function () {
        if (setup.BastionWeather && typeof setup.BastionWeather.isOutdoors === "function" && typeof State !== "undefined" && State.passage)
            return setup.BastionWeather.isOutdoors();
        return [1, 2, 4, 10, 12].includes(setup.WorldState.locationId());
    };

    CC.forceAsh = function () {
        if (setup.BastionWeather && typeof setup.BastionWeather.force === "function" && !setup.BastionWeather.is("ash"))
            setup.BastionWeather.force("ash", 720, "cityCrisis");
    };

    /* A workplace closed by an invasion: the shift does not start. */
    CC.closure = function (context) {
        const effects = CC.effects();
        return Boolean(effects && Array.isArray(effects.closed) && effects.closed.includes(context));
    };
    CC.blockWork = function (context, setResult, refresh) {
        if (!CC.closure(context)) return false;
        const crisis = CC.active();
        if (typeof setResult === "function") setResult(`crises.${crisis.kind}.closed`, { days: Math.max(1, crisis.endDay - day() + 1) }, "bad");
        if (typeof refresh === "function") refresh();
        return true;
    };

    CC.appendWarning = function (wrapper, locationId) {
        const effects = CC.effects();
        if (!wrapper || typeof document === "undefined" || !effects || !(effects.warning || []).includes(Number(locationId))) return;
        const crisis = CC.active();
        const warning = document.createElement("div");
        warning.className = "district-warning sabotage-warning city-crisis-warning";
        const title = document.createElement("strong");
        title.textContent = setup.t(`crises.${crisis.kind}.title`);
        const text = document.createElement("p");
        text.textContent = setup.t(`crises.${crisis.kind}.districtWarning`, { days: Math.max(1, crisis.endDay - day() + 1) });
        warning.append(title, text);
        wrapper.appendChild(warning);
    };

    /* Sabotages (the Patient Root's above all) reach the street and the gazette
       when they strike, while repairs drag on, and when the place reopens. */
    CC.watchSabotage = function () {
        if (!setup.Sabotage || typeof setup.Sabotage.activeEffects !== "function" || !setup.Rumours) return;
        const s = CC.state();
        const today = day();
        const active = setup.Sabotage.activeEffects();
        const placeOf = id => {
            const def = setup.Sabotage.definition(id) || {};
            return setup.t(`bastion.map.location.${Number(def.locationId) || 4}`);
        };
        const publish = (key, step, entry, importance, values) => setup.Rumours.publishFact({
            id: `sabotage:${key}:${step}`, source: "sabotage", key: `crises.sabotage.${step}Street${values.root ? "Root" : ""}`,
            gazetteKey: `crises.sabotage.${step}Gazette${values.root ? "Root" : ""}`,
            values: { target: setup.t(`sabotage.effect.${entry.id}.name`), place: placeOf(entry.id), days: values.days || 0 },
            topics: ["crime", "faction", "economy"], importance, valence: -1, scope: "bastion",
            reliability: "confirmed", truth: "confirmed", gazetteVisibility: 1, durationDays: 3, recordPublication: false });
        active.forEach(effect => {
            const key = `${effect.id}:${Number(effect.startedDay) || today}`;
            const root = String(effect.source || "").startsWith("patientRoot") && Boolean(effect.discovered);
            const seen = s.sabotages[key];
            const days = Math.max(1, Number(effect.untilDay) - today);
            if (!seen) {
                s.sabotages[key] = { id: effect.id, startedDay: Number(effect.startedDay) || today, progress: false, root };
                publish(key, "start", effect, 8, { root, days });
            } else if (!seen.progress && today - seen.startedDay >= 1 && days >= 1) {
                seen.progress = true;
                publish(key, "progress", effect, 7, { root: seen.root || root, days });
            }
        });
        Object.keys(s.sabotages).forEach(key => {
            const seen = s.sabotages[key];
            if (active.some(effect => `${effect.id}:${Number(effect.startedDay) || today}` === key)) return;
            publish(key, "end", seen, 6, { root: seen.root });
            delete s.sabotages[key];
        });
    };

    /* Invasions use the same levers as a sabotage: prices, quotas, closures. */
    if (setup.Extensions && setup.Sabotage) {
        const mult = setup.Extensions.current("Sabotage.aggregateMultiplier");
        setup.Extensions.wrap("Sabotage.aggregateMultiplier", "crises.system", function (category, context) {
            const value = mult.call(this, category, context);
            const effects = CC.effects();
            const entry = effects && effects[category] && Number(effects[category][context]);
            return Number.isFinite(entry) && entry > 0 ? value * entry : value;
        });
        const mod = setup.Extensions.current("Sabotage.aggregateModifier");
        setup.Extensions.wrap("Sabotage.aggregateModifier", "crises.system", function (category, context) {
            const value = mod.call(this, category, context);
            const effects = CC.effects();
            const entry = effects && effects[category] && Number(effects[category][context]);
            return Number.isFinite(entry) ? value + entry : value;
        });
        const closed = setup.Extensions.current("Sabotage.closed");
        setup.Extensions.wrap("Sabotage.closed", "crises.system", function (context) {
            return closed.call(this, context) || CC.closure(context);
        });
        const penalty = setup.Extensions.current("Sabotage.expeditionPenalty");
        setup.Extensions.wrap("Sabotage.expeditionPenalty", "crises.system", function () {
            const effects = CC.effects();
            return penalty.call(this) + Math.max(0, Number(effects && effects.expeditionPenalty) || 0);
        });
        const warnings = setup.Extensions.current("Sabotage.appendDistrictWarnings");
        setup.Extensions.wrap("Sabotage.appendDistrictWarnings", "crises.system", function (wrapper, locationId) {
            warnings.call(this, wrapper, locationId);
            CC.appendWarning(wrapper, locationId);
        });
    }

    /* ---------- scenes ---------- */

    CC.queue = function (entry) {
        const s = CC.state();
        if (s.pending.some(p => p.scene === entry.scene && p.crisisId === entry.crisisId)) return false;
        s.pending.push(Object.assign({ day: day() }, entry));
        return true;
    };

    /* The scene due now, if any: queued notices first (announce, aftermath,
       a night in the cold, a charge, the cough), then the crisis' two choices. */
    CC.dueScene = function (context) {
        const s = CC.state();
        if (s.pending.length) return Object.assign({ pendingIndex: 0 }, s.pending[0]);
        const crisis = CC.active();
        if (!crisis || crisis.phase !== "active") return null;
        const h = hour();
        if (h < CC.SCENE_HOURS[0] || h >= CC.SCENE_HOURS[1] || crisis.lastSceneDay === day()) return null;
        const location = Number(context && context.locationId) || setup.WorldState.locationId();
        const scenes = Object.keys(CC.DEFS[crisis.kind].scenes);
        for (let index = 0; index < scenes.length; index++) {
            const scene = scenes[index];
            if (crisis.scenes[scene]) continue;
            if (day() < crisis.startDay + index) continue;
            const where = CC.DEFS[crisis.kind].scenes[scene];
            if (where && !where.includes(location)) continue;
            if (!CC.sceneReady(crisis, scene)) continue;
            return { scene, crisisId: crisis.id, kind: crisis.kind };
        }
        return null;
    };

    CC.sceneReady = function (crisis, scene) {
        if (scene === "thirsty") return supply("waterFlasks") >= 2 && hour() >= 16 && Boolean(CC.beggar());
        if (scene === "child") return hour() >= 15;
        if (scene === "names") return Boolean(CC.namesFor().known);
        return true;
    };

    CC.beggar = function () {
        const people = (setup.NPC.ensurePopulation() || []).filter(p => p && p.alive !== false && Number(p.age) >= 18
            && Number(p.age) < 70 && !CC.protectedPerson(p)
            && (!setup.NPCEconomy || setup.NPCEconomy.stock(p, "water") <= 0));
        return people.sort((a, b) => String(a.id).localeCompare(String(b.id)))[day() % Math.max(1, people.length)] || null;
    };

    CC.namesFor = function () {
        const people = (setup.NPC.ensurePopulation() || []).filter(p => p && p.alive !== false && Number(p.age) >= 18
            && !CC.protectedPerson(p) && Number(p.homeLocation) === 10);
        const knownPeople = people.filter(p => (Number(p.playerRelation && p.playerRelation.familiarity) || 0) > 0);
        const known = (knownPeople.length ? knownPeople : people)[0] || null;
        const hated = people.slice().sort((a, b) => (Number(a.playerRelation && a.playerRelation.affinity) || 0)
            - (Number(b.playerRelation && b.playerRelation.affinity) || 0)).find(p => !known || p.id !== known.id) || null;
        return { known, hated };
    };

    CC.CHOICES = Object.freeze({
        queue: ["wait", "yield", "shove", "steal"],
        thirsty: ["give", "sell", "favour", "refuse"],
        boarded: ["water", "nail", "pry", "leave"],
        remedy: ["ignore", "buy", "expose", "partner"],
        child: ["assembly", "food", "home", "walk"],
        planks: ["leave", "join", "stop", "report"],
        granary: ["leave", "wounded", "loot", "guards"],
        names: ["refuse", "real", "innocent"],
        lost: ["guide", "point", "rob", "leave"],
        masks: ["buy", "cloths", "steal", "ignore"],
        racks: ["scrape", "salvage", "leave"],
        swarm: ["help", "catch", "hoard", "leave"],
        galleries: ["volunteer", "send", "leave"],
        nests: ["smoke", "loot", "leave"],
        hunt: ["hunt", "bait", "leave"],
        webs: ["burn", "steal", "leave"]
    });
    CC.DANGER = Object.freeze(["shove", "steal", "favour", "pry", "partner", "stop", "loot", "guards", "innocent",
        "rob", "salvage", "hoard", "send", "hunt"]);
    CC.REMEDY_PRICE = 12;
    CC.SELL_PRICE = 8;
    CC.NAME_BOUNTY = 12;

    CC.disabled = function (scene, choice) {
        if (choice === "water" || choice === "give" || choice === "sell" || choice === "favour") return supply("waterFlasks") < 1;
        if (choice === "food") return supply("foodRations") < 1;
        if (choice === "home") return !setup.Housing || setup.Housing.ensure().type === "none";
        if (scene === "masks" && choice === "buy") return tokens() < CC.MASK_PRICE || setup.Inventory.isEquipped("ashFilterMask");
        if (choice === "buy") return tokens() < CC.REMEDY_PRICE;
        if (choice === "send") return tokens() < 3 || !CC.beggar();
        return false;
    };

    /* Each answer returns {key, tone, values}. */
    CC.answer = function (crisis, scene, choice, actor) {
        const values = { name: actor ? nameOf(actor) : "", price: CC.REMEDY_PRICE, sell: CC.SELL_PRICE, bounty: CC.NAME_BOUNTY };
        const result = (suffix, tone) => ({ key: `crises.${crisis.kind}.${scene}.result.${suffix}`, tone: tone || "neutral", values });
        const s = CC.state();
        if (scene === "queue") {
            if (choice === "wait") {
                advance(90);
                if (roll(setup.Difficulty && setup.Difficulty.playerChance ? setup.Difficulty.playerChance(60) : 60)) { receive("waterFlasks", 1); return result("waitGot", "good"); }
                return result("waitEmpty", "bad");
            }
            if (choice === "yield") {
                advance(30); districtRep(setup.WorldState.locationId(), 2, "crisisYield"); hope(1, "crisisYield"); s.marks.kind++;
                return result("yield", "good");
            }
            if (choice === "shove") {
                advance(30);
                const r = resolve("crisisShove", 20, { intimidation: 5, combat: 3 }, "social");
                if (r.success) { receive("waterFlasks", 2); districtRep(setup.WorldState.locationId(), -3, "crisisShove"); bastionRep(-1, "crisisShove"); return result("shoveOk", "neutral"); }
                injure(10, 20, "cityCrisisQueue"); setup.PlayerState.adjustStress(6); districtRep(setup.WorldState.locationId(), -2, "crisisShove");
                return result("shoveFail", "bad");
            }
            if (choice === "steal") {
                advance(30);
                const r = resolve("crisisStealWater", 22, { stealth: 5, agility: 4 }, "physical");
                if (r.success) { receive("waterFlasks", 3); return result("stealOk", "good"); }
                values.fine = Math.min(tokens(), 10); setup.Economy.pay(values.fine);
                injure(12, 22, "cityCrisisGuards"); bastionRep(-2, "crisisStealWater");
                return result("stealFail", "bad");
            }
        }
        if (scene === "thirsty") {
            if (choice === "give") {
                takeSupply("waterFlasks", 1); relate(actor, { familiarity: 4, affinity: 12, trust: 8 });
                if (setup.NPCEconomy) setup.NPCEconomy.changeStock(actor, "water", 1);
                hope(1, "crisisGaveWater"); s.marks.kind++;
                return result("give", "good");
            }
            if (choice === "sell") {
                takeSupply("waterFlasks", 1); setup.Economy.credit(CC.SELL_PRICE);
                relate(actor, { familiarity: 3, affinity: -6, resentment: 8 });
                if (setup.NPCEconomy) setup.NPCEconomy.changeStock(actor, "water", 1);
                return result("sell", "neutral");
            }
            if (choice === "favour") {
                takeSupply("waterFlasks", 1); advance(30); s.marks.cruel++;
                relate(actor, { familiarity: 4, affinity: -18, trust: -10, fear: 8, resentment: 20 });
                if (setup.NPCEconomy) setup.NPCEconomy.changeStock(actor, "water", 1);
                return result("favour", "bad");
            }
            if (choice === "refuse") {
                relate(actor, { familiarity: 2, affinity: -8 });
                crisis.links.push({ kind: "refusedWater", personId: actor.id, name: nameOf(actor) });
                return result("refuse", "neutral");
            }
        }
        if (scene === "boarded") {
            if (choice === "water") {
                takeSupply("waterFlasks", 1); s.exposureMinutes += 120; hope(1, "crisisBoardedWater"); s.marks.kind++;
                return result("water", "good");
            }
            if (choice === "nail") {
                advance(30); setup.Economy.credit(4); bastionRep(1, "crisisBoardedNail"); districtRep(10, -2, "crisisBoardedNail");
                crisis.links.push({ kind: "boarded", name: "" });
                return result("nail", "neutral");
            }
            if (choice === "pry") {
                advance(45);
                const r = resolve("crisisPryBoards", 20, { agility: 4, stealth: 4, combat: 2 }, "physical");
                if (r.success) {
                    hope(1, "crisisBoardedFreed"); crisis.plannedDeaths += 1; s.marks.kind++;
                    if (!setup.Survival.currentIllness() && roll(adverse(35)))
                        setup.Survival.startIllness("greyCough", { source: "cityCrisis", severity: setup.Utils.randomInt(20, 34), remainingSleeps: setup.Utils.randomInt(3, 5) });
                    return result("pryOk", "good");
                }
                values.fine = Math.min(tokens(), 12); setup.Economy.pay(values.fine);
                injure(12, 22, "cityCrisisGuards"); setup.PlayerState.adjustStress(6);
                return result("pryFail", "bad");
            }
            if (choice === "leave") return result("leave", "neutral");
        }
        if (scene === "remedy") {
            if (choice === "ignore") return result("ignore", "neutral");
            if (choice === "buy") {
                setup.Economy.pay(CC.REMEDY_PRICE);
                const illness = setup.Survival.currentIllness();
                if (illness && roll(35)) { illness.severity = Math.max(1, Math.round(Number(illness.severity) / 2)); return result("buyHelped", "good"); }
                return result("buyUseless", "bad");
            }
            if (choice === "expose") {
                advance(20);
                const r = resolve("crisisExposeCharlatan", 18, { observation: 4, persuasion: 4, pharmacology: 3 }, "social");
                if (r.success) { districtRep(setup.WorldState.locationId(), 3, "crisisExposed"); hope(1, "crisisExposed"); return result("exposeOk", "good"); }
                districtRep(setup.WorldState.locationId(), -2, "crisisExposeFailed"); setup.PlayerState.adjustStress(5);
                return result("exposeFail", "bad");
            }
            if (choice === "partner") {
                advance(120);
                values.earned = setup.Utils.randomInt(18, 30); setup.Economy.credit(values.earned);
                bastionRep(-1, "crisisCharlatanPartner"); s.marks.cruel++; crisis.partner = true;
                crisis.links.push({ kind: "partner", name: "" });
                return result("partner", "neutral");
            }
        }
        if (scene === "child") {
            if (choice === "assembly") {
                advance(60); hope(1, "crisisChildSaved"); districtRep(setup.WorldState.locationId(), 2, "crisisChildSaved");
                setup.PlayerState.adjustStress(-2); s.marks.kind++;
                return result("assembly", "good");
            }
            if (choice === "food") {
                takeSupply("foodRations", 1); crisis.links.push({ kind: "child", chance: 45, name: "" });
                return result("food", "neutral");
            }
            if (choice === "home") {
                if (supply("foodRations") > 0) takeSupply("foodRations", 1);
                setup.PlayerState.adjustStress(3); districtRep(setup.WorldState.locationId(), 3, "crisisChildHome"); s.marks.kind++;
                return result("home", "good");
            }
            if (choice === "walk") {
                crisis.links.push({ kind: "child", chance: 75, name: "" });
                return result("walk", "neutral");
            }
        }
        if (scene === "planks") {
            if (choice === "leave") return result("leave", "neutral");
            if (choice === "join") {
                advance(60); s.warmNights += 2; districtRep(setup.WorldState.locationId(), -1, "crisisPlanks");
                return result("join", "neutral");
            }
            if (choice === "stop") {
                const r = resolve("crisisStopPlanks", 18, { intimidation: 5, persuasion: 3 }, "social");
                if (r.success) { districtRep(setup.WorldState.locationId(), 2, "crisisStopPlanks"); return result("stopOk", "good"); }
                injure(8, 18, "cityCrisisPlanks");
                return result("stopFail", "bad");
            }
            if (choice === "report") {
                advance(20); setup.Economy.credit(3); districtRep(10, -3, "crisisReportPlanks");
                return result("report", "neutral");
            }
        }
        if (scene === "granary") {
            if (choice === "leave") return result("leave", "neutral");
            if (choice === "wounded") {
                advance(60); districtRep(10, 3, "crisisRiotWounded"); s.marks.kind++;
                if (roll(adverse(20))) { injure(6, 14, "cityCrisisRiot"); return result("woundedHurt", "neutral"); }
                return result("wounded", "good");
            }
            if (choice === "loot") {
                advance(45);
                const caught = roll(clamp(adverse(35) - 2 * (Number(setup.CharacterCreation.effectiveSkillValue("stealth")) || 0), 5, 90));
                if (!caught) { values.count = between([2, 4]); receive("foodRations", values.count); districtRep(10, 1, "crisisLoot"); return result("lootOk", "good"); }
                values.fine = Math.min(tokens(), 15); setup.Economy.pay(values.fine);
                injure(15, 28, "cityCrisisGuards"); bastionRep(-3, "crisisLootCaught"); setup.PlayerState.adjustStress(8);
                return result("lootCaught", "bad");
            }
            if (choice === "guards") {
                advance(60); setup.Economy.credit(6); bastionRep(2, "crisisRiotGuards"); districtRep(10, -4, "crisisRiotGuards");
                if (roll(adverse(25))) { injure(10, 20, "cityCrisisRiot"); return result("guardsHurt", "bad"); }
                return result("guards", "neutral");
            }
        }
        if (scene === "names") {
            const { known, hated } = CC.namesFor();
            if (choice === "refuse") return result("refuse", "neutral");
            if (choice === "real") {
                setup.Economy.credit(CC.NAME_BOUNTY); values.name = nameOf(known);
                if (known && setup.NPCEconomy) setup.NPCEconomy.changeStock(known, "food", -2);
                if (known && roll(50)) {
                    relate(known, { affinity: -20, trust: -20, resentment: 25 }); districtRep(10, -3, "crisisInformer");
                    if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "names", kind: "grudge", people: [known] });
                    return result("realKnown", "bad");
                }
                return result("real", "neutral");
            }
            if (choice === "innocent") {
                values.name = nameOf(hated);
                const r = resolve("crisisFalseName", 18, { deception: 6, composure: 3 }, "social");
                if (r.success) {
                    setup.Economy.credit(CC.NAME_BOUNTY); s.marks.cruel++;
                    if (hated && setup.NPCEconomy) setup.NPCEconomy.changeStock(hated, "food", -3);
                    if (hated) relate(hated, { resentment: 15 });
                    if (hated && setup.WorldMemory) setup.WorldMemory.deed({ scene: "names", kind: "grudge", people: [hated] });
                    return result("innocentOk", "neutral");
                }
                bastionRep(-2, "crisisFalseName"); values.fine = Math.min(tokens(), 5); setup.Economy.pay(values.fine);
                return result("innocentFail", "bad");
            }
        }
        if (CC.CHOICES[scene] && !["queue", "thirsty", "boarded", "remedy", "child", "planks", "granary", "names"].includes(scene))
            return CC.answerMore(crisis, scene, choice, values, result);
        return result("leave", "neutral");
    };

    /* The seven crises added in v0.3.94: one scene each, two for the ash storm. */
    CC.answerMore = function (crisis, scene, choice, values, result) {
        const s = CC.state();
        const location = setup.WorldState.locationId();
        const pay = amount => { values.pay = amount; setup.Economy.credit(amount); };
        const fine = amount => { values.fine = Math.min(tokens(), amount); setup.Economy.pay(values.fine); };
        if (scene === "lost") {
            if (choice === "guide") {
                advance(45); s.exposureMinutes += 60; hope(1, "crisisAshGuide"); districtRep(location, 2, "crisisAshGuide"); s.marks.kind++;
                return result("guide", "good");
            }
            if (choice === "point") { advance(5); return result("point", "neutral"); }
            if (choice === "rob") {
                advance(20); s.marks.cruel++;
                const r = resolve("crisisAshRob", 18, { stealth: 4, intimidation: 4, agility: 2 }, "physical");
                if (r.success) { pay(setup.Utils.randomInt(4, 9)); bastionRep(-1, "crisisAshRob"); return result("robOk", "neutral"); }
                injure(10, 20, "cityCrisisAshRob"); setup.PlayerState.adjustStress(6);
                return result("robFail", "bad");
            }
            return result("leave", "neutral");
        }
        if (scene === "masks") {
            if (choice === "buy") {
                setup.Economy.pay(CC.MASK_PRICE); values.price = CC.MASK_PRICE;
                setup.Inventory.addItem("ashFilterMask", { silent: true, ignoreCapacity: true });
                return result("buy", "good");
            }
            if (choice === "cloths") {
                advance(90); s.clothDays = 2; hope(1, "crisisAshCloths"); districtRep(location, 2, "crisisAshCloths"); s.marks.kind++;
                return result("cloths", "good");
            }
            if (choice === "steal") {
                advance(20);
                const r = resolve("crisisAshStealMask", 20, { stealth: 5, agility: 4 }, "physical");
                if (r.success) { setup.Inventory.addItem("ashFilterMask", { silent: true, ignoreCapacity: true }); return result("stealOk", "good"); }
                fine(10); injure(10, 18, "cityCrisisGuards"); bastionRep(-1, "crisisAshStealMask");
                return result("stealFail", "bad");
            }
            return result("ignore", "neutral");
        }
        if (scene === "racks") {
            if (choice === "scrape") {
                advance(180); pay(12); setup.PlayerState.adjustStress(4); s.marks.kind++;
                if (roll(adverse(25))) { injure(8, 16, "cityCrisisIronEater"); return result("scrapeHurt", "neutral"); }
                return result("scrape", "good");
            }
            if (choice === "salvage") {
                advance(45); s.marks.cruel++;
                const r = resolve("crisisSalvageMetal", 20, { stealth: 5, agility: 3 }, "physical");
                if (r.success) { pay(setup.Utils.randomInt(10, 16)); crisis.endDay += 1; return result("salvageOk", "neutral"); }
                fine(12); injure(10, 20, "cityCrisisGuards"); districtRep(8, -3, "crisisSalvageMetal");
                return result("salvageFail", "bad");
            }
            return result("leave", "neutral");
        }
        if (scene === "swarm") {
            if (choice === "help") {
                advance(120); receive("foodRations", 1); hope(1, "crisisLocustsHelp"); districtRep(location, 2, "crisisLocustsHelp"); s.marks.kind++;
                return result("help", "good");
            }
            if (choice === "catch") {
                advance(60); values.count = between([1, 2]); receive("foodRations", values.count);
                return result("catch", "neutral");
            }
            if (choice === "hoard") {
                advance(30); s.marks.cruel++;
                const r = resolve("crisisLocustsHoard", 20, { stealth: 5, agility: 3 }, "physical");
                if (r.success) { values.count = 3; receive("foodRations", 3); districtRep(location, -1, "crisisLocustsHoard"); return result("hoardOk", "neutral"); }
                fine(12); injure(10, 20, "cityCrisisGuards"); bastionRep(-2, "crisisLocustsHoard");
                return result("hoardFail", "bad");
            }
            return result("leave", "neutral");
        }
        if (scene === "galleries") {
            if (choice === "volunteer") {
                advance(150);
                const r = resolve("crisisRondesClear", 18, { observation: 4, agility: 4, survival: 2 }, "physical");
                if (r.success) { pay(14); districtRep(6, 3, "crisisRondesClear"); s.marks.kind++; return result("volunteerOk", "good"); }
                pay(4); injure(14, 24, "cityCrisisRondesAcid"); setup.PlayerState.adjustStress(6);
                return result("volunteerFail", "bad");
            }
            if (choice === "send") {
                const who = CC.beggar();
                values.name = nameOf(who);
                setup.Economy.pay(3); pay(14); values.pay = 11; s.marks.cruel++;
                if (who) { relate(who, { familiarity: 3, affinity: 2 }); crisis.links.push({ kind: "sentRondes", personId: who.id, name: nameOf(who) }); }
                return result("send", "neutral");
            }
            return result("leave", "neutral");
        }
        if (scene === "nests") {
            if (choice === "smoke") {
                advance(120); pay(10); hope(1, "crisisHornetsSmoke"); districtRep(10, 2, "crisisHornetsSmoke"); s.marks.kind++;
                if (roll(adverse(40))) { injure(8, 16, "cityCrisisHornets"); return result("smokeStung", "neutral"); }
                return result("smoke", "good");
            }
            if (choice === "loot") {
                advance(45); s.marks.cruel++;
                const r = resolve("crisisHornetsLoot", 20, { stealth: 4, agility: 5 }, "physical");
                if (r.success) { pay(setup.Utils.randomInt(6, 14)); return result("lootOk", "good"); }
                injure(16, 28, "cityCrisisHornets"); setup.PlayerState.adjustStress(8);
                return result("lootFail", "bad");
            }
            return result("leave", "neutral");
        }
        if (scene === "hunt") {
            if (choice === "hunt") {
                advance(120);
                const r = resolve("crisisViperHunt", 20, { combat: 5, agility: 4 }, "physical");
                if (r.success) { values.count = between([2, 4]); pay(3 * values.count); districtRep(5, 2, "crisisViperHunt"); return result("huntOk", "good"); }
                injure(14, 26, "cityCrisisViper"); setup.PlayerState.adjustStress(8);
                return result("huntFail", "bad");
            }
            if (choice === "bait") { advance(90); pay(6); return result("bait", "neutral"); }
            return result("leave", "neutral");
        }
        if (scene === "webs") {
            if (choice === "burn") {
                advance(120); pay(10); s.marks.kind++;
                if (roll(adverse(20))) { injure(6, 14, "cityCrisisWebs"); return result("burnHurt", "neutral"); }
                return result("burn", "good");
            }
            if (choice === "steal") {
                advance(30); s.marks.cruel++;
                const r = resolve("crisisWebsSteal", 20, { stealth: 5, agility: 3 }, "physical");
                if (r.success) { values.count = 2; receive("foodRations", 2); pay(5); return result("stealOk", "neutral"); }
                fine(12); injure(10, 20, "cityCrisisGuards"); bastionRep(-2, "crisisWebsSteal");
                return result("stealFail", "bad");
            }
            return result("leave", "neutral");
        }
        return result("leave", "neutral");
    };

    CC.showResult = function (instance, outcome) {
        setup.ContextEvents.showResult(instance, {
            title: setup.t("crises.common.resultTitle"),
            text: setup.t(outcome.key, outcome.values),
            outcome: outcome.key.split(".").pop(),
            tone: outcome.tone
        });
    };

    CC.noticeText = function (entry) {
        if (entry.scene === "announce") return { key: `crises.${entry.kind}.announce`, tone: "bad", values: {} };
        if (["caught", "charge", "eaten", "stung", "bitten"].includes(entry.scene)) return { key: `crises.${entry.kind}.${entry.scene}`, tone: "bad", values: {} };
        if (entry.scene === "night") return { key: entry.outside ? "crises.cold.nightOutside" : "crises.cold.nightHome", tone: "bad", values: {} };
        return null;
    };

    CC.aftermathText = function (entry) {
        const deaths = Array.isArray(entry.deaths) ? entry.deaths : [];
        const parts = [deaths.length
            ? setup.t(`crises.${entry.kind}.aftermath`, { count: deaths.length, names: deaths.slice(0, 4).join(", ") })
            : setup.t(`crises.${entry.kind}.aftermathNone`)];
        (entry.links || []).forEach(link => {
            const key = { refusedWater: "crises.water.after.refused", boarded: "crises.fever.after.boarded",
                partner: "crises.fever.after.partner", child: "crises.cold.after.child", sentRondes: "crises.rondes.after.sent" }[link.kind];
            if (key && (link.kind !== "partner" || deaths.length)) parts.push(setup.t(key, { name: link.name, count: deaths.length }));
        });
        return parts.join(" ");
    };

    setup.ContextEvents.register({
        id: CC.EVENT_ID,
        family: "city_crisis",
        difficultyTone: "bad",
        repeatPolicy: "repeatable",
        weight: 1,
        ignoreRecencyPenalties: true,
        isEligible(context) { return Boolean(CC.dueScene(context)); },
        forceTrigger(context) { return Boolean(CC.dueScene(context)); },
        createInstance(context) {
            const due = CC.dueScene(context);
            if (!due) return null;
            const actor = due.scene === "thirsty" ? CC.beggar() : null;
            return { sceneId: due.scene, crisisId: due.crisisId, crisisKind: due.kind, actorIds: actor ? [actor.id] : [] };
        },
        open(instance) {
            const s = CC.state();
            const scene = instance.sceneId;
            const pendingIndex = s.pending.findIndex(p => p.scene === scene && p.crisisId === instance.crisisId);
            if (pendingIndex >= 0) {
                const entry = s.pending.splice(pendingIndex, 1)[0];
                if (scene === "aftermath") {
                    setup.ContextEvents.showResult(instance, { title: setup.t(`crises.${entry.kind}.aftermathTitle`),
                        text: CC.aftermathText(entry), outcome: "aftermath", tone: "bad" });
                    return true;
                }
                const notice = CC.noticeText(entry);
                if (!notice) { setup.ContextEvents.finish(instance, "gone", {}); return false; }
                setup.ContextEvents.showResult(instance, { title: setup.t(`crises.${entry.kind}.title`),
                    text: setup.t(notice.key, notice.values), outcome: scene, tone: notice.tone });
                return true;
            }
            const crisis = CC.active();
            if (!crisis || crisis.id !== instance.crisisId || crisis.scenes[scene]) {
                setup.ContextEvents.finish(instance, "gone", {});
                return false;
            }
            const actor = instance.actorIds && instance.actorIds.length ? person(instance.actorIds[0]) : null;
            if (scene === "thirsty" && !actor) { setup.ContextEvents.finish(instance, "gone", {}); return false; }
            crisis.scenes[scene] = day();
            crisis.lastSceneDay = day();
            const names = scene === "names" ? CC.namesFor() : {};
            const values = { name: actor ? nameOf(actor) : "", price: scene === "masks" ? CC.MASK_PRICE : CC.REMEDY_PRICE, sell: CC.SELL_PRICE, bounty: CC.NAME_BOUNTY,
                known: names.known ? nameOf(names.known) : "", hated: names.hated ? nameOf(names.hated) : "" };
            setup.ContextEvents.openScene(setup.t(`crises.${crisis.kind}.${scene}.title`), content => {
                setup.ContextEvents.paragraph(content, setup.t(`crises.${crisis.kind}.${scene}.lead`, values), "context-event-lead");
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                CC.CHOICES[scene].forEach(choice => {
                    if (scene === "names" && choice === "innocent" && !names.hated) return;
                    setup.ContextEvents.addButton(actions, setup.t(`crises.${crisis.kind}.${scene}.choice.${choice}`, values),
                        () => CC.showResult(instance, CC.answer(crisis, scene, choice, actor)),
                        { className: CC.DANGER.includes(choice) ? "is-danger" : "", disabled: CC.disabled(scene, choice) });
                });
                content.appendChild(actions);
            }, "city-crisis-event");
            return true;
        }
    });

    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
        setup.WorldTimeHooks.register("cityCrises", minutes => {
            const s = CC.state();
            if (Number(s.lastDailyDay) !== day()) {
                s.lastDailyDay = day();
                CC.daily();
            }
            CC.onTimeStep(minutes);
        }, 81);
    }

    /* v0.4.0: the world remembers. A choice during a crisis stays with the
     * person it touched and with a few adults who saw it (SocialAftermath,
     * SocialRipples). [scene, kind, person concerned, onlookers, onlookers' kind] */
    CC.MEMORY = Object.freeze({
        queue: { yield: ["waterYield", "respect", null, 2], shoveOk: ["waterShove", "grudge", null, 2], shoveFail: ["waterShove", "grudge", null, 2] },
        thirsty: { give: ["waterGiven", "gratitude", "actor", 1, "respect"], sell: ["waterSold", "grudge", "actor", 0],
            favour: ["waterForFavour", "grudge", "actor", 0], refuse: ["waterRefused", "grudge", "actor", 0] },
        boarded: { nail: ["boardedNailed", "grudge", null, 2], pryOk: ["boardedFreed", "respect", null, 2] },
        remedy: { exposeOk: ["charlatanExposed", "respect", null, 2], partner: ["charlatanPartner", "grudge", null, 1] },
        child: { assembly: ["childSheltered", "respect", null, 2], home: ["childSheltered", "respect", null, 2] },
        planks: { report: ["planksReported", "grudge", null, 2], stopOk: ["planksStopped", "respect", null, 1] },
        granary: { wounded: ["riotWounded", "gratitude", null, 2], woundedHurt: ["riotWounded", "gratitude", null, 2],
            guards: ["riotGuards", "grudge", null, 2], guardsHurt: ["riotGuards", "grudge", null, 2] },
        lost: { guide: ["ashGuide", "respect", null, 1], robOk: ["ashRob", "grudge", null, 1], robFail: ["ashRob", "grudge", null, 1] },
        masks: { cloths: ["ashCloths", "gratitude", null, 2] },
        racks: { scrape: ["ironScrape", "respect", null, 1], scrapeHurt: ["ironScrape", "respect", null, 1] },
        swarm: { help: ["locustHelp", "respect", null, 2], hoardOk: ["locustHoard", "grudge", null, 1] },
        galleries: { volunteerOk: ["rondesVolunteer", "respect", null, 1], send: ["rondesSent", "grudge", null, 1] },
        nests: { smoke: ["nestsBurnt", "gratitude", null, 2], smokeStung: ["nestsBurnt", "gratitude", null, 2], lootOk: ["nestsLooted", "grudge", null, 1] },
        hunt: { huntOk: ["viperHunt", "respect", null, 1] },
        webs: { burn: ["websBurnt", "respect", null, 1], burnHurt: ["websBurnt", "respect", null, 1] }
    });
    const answerBeforeMemory = CC.answer;
    CC.answer = function (crisis, scene, choice, actor) {
        const outcome = answerBeforeMemory.apply(this, arguments);
        const suffix = outcome && String(outcome.key || "").split(".result.")[1];
        const rule = suffix && CC.MEMORY[scene] && CC.MEMORY[scene][suffix];
        if (rule && setup.WorldMemory) setup.WorldMemory.deed({ scene: rule[0], kind: rule[1],
            people: rule[2] === "actor" && actor ? [actor] : [], witnesses: rule[3], witnessKind: rule[4] });
        return outcome;
    };
    /* A death the player caused is not forgotten by the family. */
    const finishBeforeMemory = CC.finishCrisis;
    CC.finishCrisis = function (crisis) {
        const result = finishBeforeMemory.apply(this, arguments);
        const scenes = { refusedWater: "waterRefusedDeath", sentRondes: "rondesSentDeath" };
        (crisis && crisis.links || []).forEach(link => {
            if (!link.died || !scenes[link.kind] || !setup.WorldMemory) return;
            setup.WorldMemory.deed({ scene: scenes[link.kind], kind: "grudge", people: setup.WorldMemory.kin(person(link.personId)) });
        });
        return result;
    };
}());
