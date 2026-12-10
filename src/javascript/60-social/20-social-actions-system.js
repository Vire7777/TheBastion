"use strict";

/* Social contests, intimidation, action resolution and NPC initiatives. */
setup.SocialActions.socialScore = function (person, actionId) {
    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        return setup.InteractionResolution.score(person, {
            action: actionId,
            context: "social",
            difficulty: 0,
            randomRange: 7,
            /* Ordinary gestures do not receive an automatic skill bonus. */
            skills: null
        }).total;
    }
    return setup.SocialActions.randomVariation(person, actionId, 7);
};

setup.SocialActions.skillContest = function (person, actionId) {
    const skillSets = {
        intimidate: { intimidation: 7, combat: 3, strength: 2 },
        extort: { intimidation: 7, streetwise: 3, strength: 2 },
        scam: { deception: 7, streetwise: 3, appraisal: 2 },
        rumor: { deception: 6, streetwise: 4, oratory: 3 },
        pickpocket: { stealth: 7, agility: 3, streetwise: 2 }
    };
    const difficulties = {
        intimidate: 4,
        extort: 8,
        scam: 6,
        rumor: 4,
        pickpocket: 8
    };
    if (setup.InteractionResolution && typeof setup.InteractionResolution.score === "function") {
        const context = actionId === "pickpocket" ? "stealth" : "social";
        const result = setup.InteractionResolution.score(person, {
            action: actionId,
            context,
            difficulty: Number(difficulties[actionId]) || 0,
            skills: skillSets[actionId] || null,
            randomRange: 8
        });
        if (actionId === "rumor") {
            result.total += Math.min(12, Math.max(0, setup.SocialActions.crowdSize(person) - 2) * 2);
        }
        if (actionId === "pickpocket") {
            const crowd = setup.SocialActions.crowdSize(person);
            result.total += crowd >= 8 ? 10 : (crowd >= 4 ? 5 : -5);
            if (["guard", "scout", "hunter", "smuggler", "fence"].includes(person.occupation)) result.total -= 7;
        }
        if (actionId === "extort") {
            result.total -= Math.max(0, setup.SocialActions.crowdSize(person) - 3) * 2;
        }
        return result.total;
    }
    return setup.SocialActions.randomVariation(person, `contest:${actionId}`, 8);
};

setup.SocialActions.intimidationPersonalOptions = function (person) {
    const knowledge = setup.NPC.ensureKnowledge(person);
    const options = [];

    if (Number(knowledge.nameLevel) < 2) {
        options.push({
            id: "name",
            apply: function () {
                knowledge.nameLevel = 2;
                knowledge.name = true;
                return setup.SocialActions.localizedText({
                    en: `My name is ${person.firstName} ${person.lastName}.`,
                    fr: `Je m’appelle ${person.firstName} ${person.lastName}.`,
                    es: `Me llamo ${person.firstName} ${person.lastName}.`,
                    hu: `${person.firstName} ${person.lastName} a nevem.`
                });
            }
        });
    }

    if (Number(knowledge.occupationLevel) < 2) {
        options.push({
            id: "occupation",
            apply: function () {
                knowledge.occupationLevel = 2;
                knowledge.occupation = true;
                const job = setup.NPC.professionLabel(person).toLowerCase();
                return setup.SocialActions.localizedText({
                    en: `I work as ${job}.`,
                    fr: `Je travaille comme ${job}.`,
                    es: `Trabajo como ${job}.`,
                    hu: `${job} a foglalkozásom.`
                });
            }
        });
    }

    if (!knowledge.home) {
        options.push({
            id: "home",
            apply: function () {
                knowledge.home = true;
                const place = setup.World && typeof setup.World.locationName === "function"
                    ? setup.World.locationName(person.homeLocation)
                    : String(person.homeLocation);
                return setup.SocialActions.localizedText({
                    en: `My home is in ${place}.`,
                    fr: `Mon logement se trouve du côté de ${place.toLowerCase()}.`,
                    es: `Mi alojamiento está por ${place.toLowerCase()}.`,
                    hu: `A szállásom ${place} környékén van.`
                });
            }
        });
    }

    if (!knowledge.family) {
        const familyRoles = ["spouse", "partner", "parent", "child", "sibling"];
        const familyLink = (person.socialLinks || []).find(link => (
            Array.isArray(link.roles)
            && link.roles.some(role => familyRoles.includes(role))
            && setup.NPC.personById(link.targetId)
        ));
        if (familyLink) {
            options.push({
                id: "family",
                apply: function () {
                    const target = setup.NPC.personById(familyLink.targetId);
                    const targetKnowledge = setup.NPC.ensureKnowledge(target);
                    targetKnowledge.nameLevel = 2;
                    targetKnowledge.name = true;
                    knowledge.family = true;
                    const fullName = `${target.firstName} ${target.lastName}`;
                    return setup.SocialActions.localizedText({
                        en: `${fullName} is part of my family.`,
                        fr: `${fullName} fait partie de ma famille.`,
                        es: `${fullName} es de mi familia.`,
                        hu: `${fullName} a családom tagja.`
                    });
                }
            });
        }
    }

    return options;
};

setup.SocialActions.intimidationOtherCandidates = function (person) {
    const population = setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : [];
    const linked = (person.socialLinks || [])
        .map(link => ({ link, target: setup.NPC.personById(link.targetId) }))
        .filter(entry => entry.target && entry.target.alive);

    if (linked.length > 0) return linked;

    return population
        .filter(target => target.id !== person.id && target.alive && (
            target.workLocation === person.workLocation
            || target.homeLocation === person.homeLocation
        ))
        .map(target => ({ link: null, target }));
};

setup.SocialActions.intimidationRoleFact = function (person, target, link) {
    const fullName = `${target.firstName} ${target.lastName}`;
    const roles = link && Array.isArray(link.roles) ? link.roles : [];

    if (roles.some(role => ["spouse", "partner"].includes(role))) {
        return setup.SocialActions.localizedText({
            en: `${fullName} and I share a home.`,
            fr: `${fullName} et moi partageons le même foyer.`,
            es: `${fullName} y yo compartimos vivienda.`,
            hu: `${fullName} és én egy háztartásban élünk.`
        });
    }
    if (roles.includes("lover")) {
        return setup.SocialActions.localizedText({
            en: `${fullName} and I meet away from other people.`,
            fr: `${fullName} et moi nous retrouvons à l’écart des autres.`,
            es: `${fullName} y yo nos vemos lejos de los demás.`,
            hu: `${fullName} és én másoktól távol szoktunk találkozni.`
        });
    }
    if (roles.some(role => ["parent", "child", "sibling"].includes(role))) {
        return setup.SocialActions.localizedText({
            en: `${fullName} is part of my family.`,
            fr: `${fullName} fait partie de ma famille.`,
            es: `${fullName} es de mi familia.`,
            hu: `${fullName} a családom tagja.`
        });
    }
    if (roles.some(role => ["bestFriend", "friend"].includes(role))) {
        return setup.SocialActions.localizedText({
            en: `I trust ${fullName}.`,
            fr: `Je fais confiance à ${fullName}.`,
            es: `Confío en ${fullName}.`,
            hu: `${fullName} olyan ember, akiben megbízom.`
        });
    }
    if (roles.some(role => ["enemy", "rival"].includes(role)) || (link && Number(link.affinity) <= -30)) {
        return setup.SocialActions.localizedText({
            en: `Be careful around ${fullName}. We have unfinished business.`,
            fr: `Méfiez-vous de ${fullName}. Nous avons un contentieux.`,
            es: `Ten cuidado con ${fullName}. Tenemos cuentas pendientes.`,
            hu: `Vigyázz ${fullName} közelében. Van egy lezáratlan ügyünk.`
        });
    }
    if (roles.includes("coworker")) {
        return setup.SocialActions.localizedText({
            en: `${fullName} works with me.`,
            fr: `${fullName} travaille avec moi.`,
            es: `${fullName} trabaja conmigo.`,
            hu: `${fullName} velem dolgozik.`
        });
    }
    if (roles.includes("neighbor")) {
        return setup.SocialActions.localizedText({
            en: `${fullName} lives near me.`,
            fr: `${fullName} habite près de chez moi.`,
            es: `${fullName} vive cerca de mi casa.`,
            hu: `${fullName} a közelemben lakik.`
        });
    }

    const job = setup.NPC.professionLabel(target).toLowerCase();
    return setup.SocialActions.localizedText({
        en: `${fullName} works as ${job}.`,
        fr: `${fullName} travaille comme ${job}.`,
        es: `${fullName} trabaja como ${job}.`,
        hu: `${fullName} foglalkozása: ${job}.`
    });
};

setup.SocialActions.intimidationRewardActions = function (person) {
    const profile = setup.SocialActions.ensureProfile(person);
    const actions = [];
    if (setup.SocialActions.intimidationPersonalOptions(person).length > 0) {
        actions.push({ id: "personal", labelKey: "social.intimidate.reward.personal" });
    }
    if (setup.SocialActions.intimidationOtherCandidates(person).length > 0) {
        actions.push({ id: "other", labelKey: "social.intimidate.reward.other" });
    }
    if (Number(profile.wallet) > 0) {
        actions.push({ id: "tokens", labelKey: "social.intimidate.reward.tokens" });
    }
    if (Array.isArray(profile.carriedItems) && profile.carriedItems.length > 0) {
        actions.push({ id: "item", labelKey: "social.intimidate.reward.item" });
    }
    actions.push({ id: "stop", labelKey: "social.intimidate.reward.stop" });
    return actions;
};

setup.SocialActions.resolveIntimidationReward = function (person, rewardType) {
    const session = setup.NPC.currentConversationSession(person);
    const profile = setup.SocialActions.ensureProfile(person);
    const pending = Boolean(session.intimidationRewardPending);
    session.intimidationRewardPending = false;

    if (!pending) {
        return { text: setup.SocialActions.line(person, "intimidateAlreadyStripped", `missing:${rewardType}`) };
    }

    if (rewardType === "personal") {
        const options = setup.SocialActions.intimidationPersonalOptions(person);
        if (options.length === 0) {
            return { text: setup.SocialActions.line(person, "intimidatePersonalNone", rewardType) };
        }
        const option = options[setup.NPC.stringHash(`${person.id}:personal:${setup.SocialActions.day()}:${session.serial || 0}`) % options.length];
        const information = option.apply();
        setup.SocialActions.modifyRelation(person, { trust: -1, resentment: 2 });
        return { text: setup.SocialActions.line(person, "intimidatePersonalInfo", option.id, { information }) };
    }

    if (rewardType === "other") {
        const candidates = setup.SocialActions.intimidationOtherCandidates(person);
        if (candidates.length === 0) {
            return { text: setup.SocialActions.line(person, "intimidateOtherNone", rewardType) };
        }
        const entry = candidates[setup.NPC.stringHash(`${person.id}:other:${setup.SocialActions.day()}:${session.serial || 0}`) % candidates.length];
        const targetKnowledge = setup.NPC.ensureKnowledge(entry.target);
        targetKnowledge.nameLevel = 2;
        targetKnowledge.name = true;
        const information = setup.SocialActions.intimidationRoleFact(person, entry.target, entry.link);
        setup.SocialActions.modifyRelation(person, { trust: -2, resentment: 3 });
        return { text: setup.SocialActions.line(person, "intimidateOtherInfo", entry.target.id, { information }) };
    }

    if (rewardType === "tokens") {
        const available = Math.max(0, Number(profile.wallet) || 0);
        if (available <= 0) {
            return { text: setup.SocialActions.line(person, "intimidateNoTokens", rewardType) };
        }
        const amount = Math.min(available, 1 + (setup.NPC.stringHash(`${person.id}:intimidationTokens:${setup.SocialActions.day()}`) % 6));
        profile.wallet -= amount;
        setup.SocialActions.addPlayerTokens(amount);
        setup.SocialActions.modifyRelation(person, { affinity: -3, trust: -2, resentment: 4 });
        return { text: setup.SocialActions.line(person, "intimidateTokens", amount, { amount }) };
    }

    if (rewardType === "item") {
        if (!Array.isArray(profile.carriedItems) || profile.carriedItems.length === 0) {
            return { text: setup.SocialActions.line(person, "intimidateNoItem", rewardType) };
        }
        const index = setup.NPC.stringHash(`${person.id}:intimidationItem:${setup.SocialActions.day()}`) % profile.carriedItems.length;
        const itemId = profile.carriedItems.splice(index, 1)[0];
        setup.Inventory.grantReward(itemId, { source: "intimidation", silent: true });
        setup.SocialActions.modifyRelation(person, { affinity: -3, trust: -2, resentment: 4 });
        return {
            text: setup.SocialActions.line(person, "intimidateItem", itemId, { item: setup.SocialActions.itemName(itemId) })
        };
    }

    return { text: setup.SocialActions.line(person, "intimidateWalkAway", rewardType) };
};

setup.SocialActions.resolveAction = function (person, actionId) {
    const id = String(actionId || "");
    const definition = setup.SocialActions.actionDefinition(id);

    /* Availability metadata is enforced again at resolution time. Hiding an
       action in the UI is never the only protection for target/cooldown rules. */
    if (definition && !setup.SocialActions.targetAllowed(person, definition)) return { text: "" };
    if (definition && setup.SocialActions.actionCooldownRemaining(person, id) > 0) {
        return { text: setup.t("social.action.cooldown") };
    }

    setup.SocialActions.ensureProfile(person);
    setup.SocialActions.markUsed(person, id);
    const relation = setup.SocialActions.ensureRelation(person);
    const beforeRelation = Object.assign({}, relation);
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const resolution = setup.SocialActions.resolveRegisteredAction(person, id, { relation, traits });
    const result = resolution.handled ? resolution.result : { text: "" };
    if (resolution.handled) setup.SocialActions.startActionCooldown(person, id);
    if (resolution.handled && setup.NPCMemory && typeof setup.NPCMemory.notePlayerAction === "function") {
        setup.NPCMemory.notePlayerAction(person, id, beforeRelation, relation, result);
    }
    return result;
};


setup.SocialActions.giveNpcGiftToPlayer = function (person) {
    const profile = setup.SocialActions.ensureProfile(person);
    if (setup.NPCEconomy) setup.NPCEconomy.ensure(person);
    const day = setup.SocialActions.day();
    const preferred = setup.NPC.stringHash(`${person.id}:npcGift:${day}`) % 4;
    const options = [];
    if (!setup.NPCEconomy || setup.NPCEconomy.stock(person, "food") > 0) options.push("food");
    if (!setup.NPCEconomy || setup.NPCEconomy.stock(person, "water") > 0) options.push("water");
    const disposable = setup.NPCEconomy ? setup.NPCEconomy.disposableTokens(person) : Math.max(0, Number(profile.wallet) || 0);
    if (disposable >= 2) options.push("tokens");
    if (Array.isArray(profile.carriedItems) && profile.carriedItems.some(id =>
        setup.Utils.isAdult(person) || !setup.SocialActions.isRestrictedSubstanceItem(id))) options.push("item");
    if (!options.length) {
        // An attempted kindness is not a material gift and does not earn a gift receipt.
        // Still consume this daily opportunity, so reopening cannot farm promises.
        profile.memory.lastNpcGiftDay = day;
        return setup.SocialActions.line(person, "npcGiftEmpty", `npcGift:${day}:empty`);
    }

    const preferredKind = ["food", "water", "tokens", "item"][preferred];
    const choice = options.includes(preferredKind) ? preferredKind : options[setup.NPC.stringHash(`${person.id}:npcGift:fallback:${day}`) % options.length];
    let giftName;
    if (choice === "food") {
        if (setup.NPCEconomy) setup.NPCEconomy.changeStock(person, "food", -1);
        setup.Inventory.addSupply("foodRations", 1, { silent: true });
        giftName = setup.t("social.gift.food").toLowerCase();
    } else if (choice === "water") {
        if (setup.NPCEconomy) setup.NPCEconomy.changeStock(person, "water", -1);
        setup.Inventory.addSupply("waterFlasks", 1, { silent: true });
        giftName = setup.t("social.gift.water").toLowerCase();
    } else if (choice === "tokens") {
        profile.wallet -= 2;
        setup.SocialActions.addPlayerTokens(2);
        if (setup.NPCEconomy) setup.NPCEconomy.ensure(person).status = setup.NPCEconomy.cashStatus(person);
        giftName = setup.SocialActions.localizedText({
            en: "two metal tokens",
            fr: "deux jetons métalliques",
            es: "dos fichas metálicas",
            hu: "két fémzseton"
        });
    } else {
        // Defence in depth: an old save must not make a child gift contraband.
        const index = profile.carriedItems.findIndex(id => setup.Utils.isAdult(person)
            || !setup.SocialActions.isRestrictedSubstanceItem(id));
        if (index < 0) return setup.SocialActions.line(person, "npcGiftEmpty", `npcGift:${day}:empty`);
        const itemId = profile.carriedItems.splice(index, 1)[0];
        setup.Inventory.grantReward(itemId, { source: "npcGift", silent: true });
        giftName = setup.SocialActions.itemName(itemId);
    }
    profile.memory.lastNpcGiftDay = day;
    setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 1, trust: 1 });
    if (setup.NPCMemory && typeof setup.NPCMemory.record === "function") {
        setup.NPCMemory.record(person, { source: "npcGift", type: "npcGift", valence: 1, weight: 4, tags: ["gift", "help"] });
    }
    return setup.SocialActions.line(person, "npcGift", `npcGift:${day}`, { gift: giftName });
};

setup.SocialActions.prepareConversation = function (person) {
    const profile = setup.SocialActions.ensureProfile(person);
    const relation = setup.SocialActions.ensureRelation(person);
    const session = setup.NPC.currentConversationSession(person);
    if (session.socialPrepared) return session;
    session.socialPrepared = true;
    session.socialActions = session.socialActions || {};

    const day = setup.SocialActions.day();
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const compassion = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "compassion") : 50;
    const loyalty = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "loyalty") : 50;
    const opportunismScore = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "opportunism") : 50;
    const dominance = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "dominance") : 50;
    const vindictiveness = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "vindictiveness") : 50;
    const memoryScore = setup.NPCMemory ? setup.NPCMemory.score(person) : 0;
    const roll = setup.NPC.stringHash(`${person.id}:initiative:${day}`) % 100;
    const hasPreviousInitiative = profile.memory.lastNpcInitiativeDay !== null
        && profile.memory.lastNpcInitiativeDay !== undefined;
    const lastInitiative = hasPreviousInitiative ? Number(profile.memory.lastNpcInitiativeDay) : null;
    if (hasPreviousInitiative && (lastInitiative === day || day - lastInitiative < 2)) return session;

    const locationId = Number(setup.WorldState.locationId()) || 0;
    const districtReputation = setup.Reputation.district ? setup.Reputation.district.get(locationId) : 0;
    const bastionReputation = setup.Reputation.bastion ? setup.Reputation.bastion.get() : 0;
    const publicGiftBonus = Math.max(0, Math.min(7, Math.floor(districtReputation / 12) + Math.floor(bastionReputation / 20)));
    const baseFriendlyGiftChance = (traits.includes("generous") ? 16 : (traits.includes("naive") || traits.includes("kind") ? 8 : 3))
        + publicGiftBonus
        + Math.max(0, Math.floor((compassion - 50) / 10))
        + Math.max(0, Math.floor((loyalty - 50) / 14))
        + Math.max(0, Math.floor(memoryScore / 8));
    const friendlyGiftChance = setup.Difficulty.playerChance(baseFriendlyGiftChance, { scale: 0.5 });
    if ((Number(relation.affinity) || 0) >= 35 && (Number(relation.trust) || 0) >= 20 && roll < friendlyGiftChance) {
        session.openingAddon = setup.SocialActions.giveNpcGiftToPlayer(person);
        profile.memory.lastNpcInitiativeDay = day;
        return session;
    }

    const grudgeScore = setup.NPCBehaviour ? setup.NPCBehaviour.grudgeScore(person) : 0;
    const hostile = (Number(relation.affinity) || 0) <= -20 || (Number(relation.resentment) || 0) >= 20 || grudgeScore >= 72;
    const opportunistic = traits.includes("opportunistic") || traits.includes("manipulative") || traits.includes("cruel") || opportunismScore >= 64;
    if (!hostile && !opportunistic) return session;

    const crowd = setup.SocialActions.crowdSize(person);
    const eventRoll = setup.NPC.stringHash(`${person.id}:initiativeType:${day}`) % 100;
    const reputationShift = setup.Reputation.context ? setup.Reputation.context.opportunismShift(person, locationId) : 0;
    const initiativeShift = reputationShift + Math.round((opportunismScore - 50) * 0.12) + Math.round((dominance - 50) * 0.05);
    const racketLimit = setup.Difficulty.adverseChance(setup.Utils.clamp(18 + initiativeShift + Math.round((dominance - 50) * 0.10), 1, 90));
    const scamLimit = setup.Difficulty.adverseChance(setup.Utils.clamp(30 + initiativeShift + Math.round((opportunismScore - 50) * 0.12), racketLimit, 94));
    const intimidationLimit = setup.Difficulty.adverseChance(setup.Utils.clamp(42 + initiativeShift + Math.round((dominance - 50) * 0.08), scamLimit, 96));
    const rumorLimit = setup.Difficulty.adverseChance(setup.Utils.clamp(50 + initiativeShift + Math.round((vindictiveness - 50) * 0.10), intimidationLimit, 98));
    let initiative = null;
    if (hostile && Number(profile.wallet) >= 0 && setup.SocialActions.playerTokens() >= 2 && crowd <= 6 && eventRoll < racketLimit) {
        initiative = { type: "racket", amount: 2 + (setup.NPC.stringHash(`${person.id}:racket:${day}`) % 4) };
    } else if (opportunistic && setup.SocialActions.playerTokens() >= 3 && eventRoll < scamLimit) {
        initiative = { type: "scam", amount: 3 + (setup.NPC.stringHash(`${person.id}:npcScam:${day}`) % 4), inspected: false };
    } else if (hostile && eventRoll < intimidationLimit) {
        initiative = { type: "intimidation" };
    } else if ((traits.includes("resentful") || traits.includes("manipulative") || hostile) && eventRoll < rumorLimit) {
        initiative = { type: "rumor" };
    }

    if (initiative) {
        session.npcInitiative = initiative;
        profile.memory.lastNpcInitiativeDay = day;
    }
    return session;
};

setup.SocialActions.activeNpcInitiative = function (person) {
    const session = setup.NPC.currentConversationSession(person);
    return session.npcInitiative && !session.npcInitiative.resolved ? session.npcInitiative : null;
};

setup.SocialActions.npcInitiativeText = function (person, initiative) {
    const variables = { amount: initiative.amount || 0 };
    if (initiative.type === "racket") return setup.SocialActions.line(person, "npcRacket", `npc:racket:${setup.SocialActions.day()}`, variables);
    if (initiative.type === "scam") return setup.SocialActions.line(person, "npcScam", `npc:scam:${setup.SocialActions.day()}`, variables);
    if (initiative.type === "intimidation") return setup.SocialActions.line(person, "npcIntimidation", `npc:intimidation:${setup.SocialActions.day()}`, variables);
    return setup.SocialActions.line(person, "npcRumor", `npc:rumor:${setup.SocialActions.day()}`, variables);
};

setup.SocialActions.npcInitiativeActions = function (person, initiative) {
    const actions = [];
    if (initiative.type === "racket") {
        if (setup.SocialActions.playerTokens() >= initiative.amount) actions.push({ id: "npc:racket:pay", labelKey: "social.npc.racket.pay", variables: { amount: initiative.amount } });
        actions.push({ id: "npc:racket:refuse", labelKey: "social.npc.racket.refuse" });
        if (setup.NPC.playerSkillValue("intimidation") >= 1) actions.push({ id: "npc:racket:counter", labelKey: "social.npc.counterIntimidate", variables: { value: setup.NPC.playerSkillValue("intimidation") }, cssClass: "is-hostile" });
    } else if (initiative.type === "scam") {
        if (setup.SocialActions.playerTokens() >= initiative.amount) actions.push({ id: "npc:scam:accept", labelKey: "social.npc.scam.accept", variables: { amount: initiative.amount } });
        if (setup.NPC.playerSkillValue("instinct") >= 1 && !initiative.inspected) actions.push({ id: "npc:scam:inspect", labelKey: "social.npc.scam.inspect", variables: { value: setup.NPC.playerSkillValue("instinct") } });
        actions.push({ id: "npc:scam:refuse", labelKey: "social.npc.scam.refuse" });
    } else if (initiative.type === "intimidation") {
        actions.push({ id: "npc:intimidation:yield", labelKey: "social.npc.intimidation.yield" });
        if (setup.NPC.playerSkillValue("composure") >= 1) actions.push({ id: "npc:intimidation:stand", labelKey: "social.npc.intimidation.stand", variables: { value: setup.NPC.playerSkillValue("composure") } });
        if (setup.NPC.playerSkillValue("intimidation") >= 1) actions.push({ id: "npc:intimidation:counter", labelKey: "social.npc.counterIntimidate", variables: { value: setup.NPC.playerSkillValue("intimidation") }, cssClass: "is-hostile" });
    } else if (initiative.type === "rumor") {
        actions.push({ id: "npc:rumor:ignore", labelKey: "social.npc.rumor.ignore" });
        if (setup.NPC.playerSkillValue("persuasion") >= 1) actions.push({ id: "npc:rumor:persuade", labelKey: "social.npc.rumor.persuade", variables: { value: setup.NPC.playerSkillValue("persuasion") } });
        if (setup.NPC.playerSkillValue("intimidation") >= 1) actions.push({ id: "npc:rumor:counter", labelKey: "social.npc.counterIntimidate", variables: { value: setup.NPC.playerSkillValue("intimidation") }, cssClass: "is-hostile" });
    }
    return actions;
};

setup.SocialActions.resolveNpcInitiative = function (person, actionId) {
    const initiative = setup.SocialActions.activeNpcInitiative(person);
    if (!initiative) return { text: "" };
    const relation = setup.SocialActions.ensureRelation(person);
    const profile = setup.SocialActions.ensureProfile(person);
    let result = { text: "" };

    if (actionId === "npc:racket:pay") {
        setup.SocialActions.addPlayerTokens(-initiative.amount);
        profile.wallet += initiative.amount;
        setup.SocialActions.modifyRelation(person, { familiarity: 2, respect: -3, fear: -2 });
        result.text = setup.SocialActions.line(
            person,
            "npcRacketPaid",
            actionId,
            { amount: initiative.amount }
        );
    } else if (actionId === "npc:racket:refuse") {
        setup.SocialActions.modifyRelation(person, { affinity: -4, respect: 2, resentment: 3 });
        result.text = setup.SocialActions.line(person, "npcRacketRefused", actionId);
    } else if (actionId === "npc:racket:counter" || actionId === "npc:intimidation:counter" || actionId === "npc:rumor:counter") {
        const localModifier = setup.Reputation.district
            ? setup.Reputation.district.interactionModifier(person, { action: "intimidate", context: "social" })
            : 0;
        const score = setup.NPC.playerSkillValue("intimidation") * 10 + setup.NPC.playerSkillValue("strength") * 2 - (Number(person.personality && person.personality.courage) || 50) * 0.2 + localModifier + setup.SocialActions.randomVariation(person, actionId, 8);
        if (score >= 10) {
            setup.SocialActions.modifyRelation(person, { affinity: -5, fear: 10, respect: 2, resentment: 3 });
            result.text = setup.SocialActions.line(person, "npcCounterSuccess", actionId);
        } else {
            setup.SocialActions.modifyRelation(person, { affinity: -6, respect: -4, resentment: 5 });
            result.text = setup.SocialActions.line(person, "npcCounterFailure", actionId);
        }
    } else if (actionId === "npc:scam:accept") {
        setup.SocialActions.addPlayerTokens(-initiative.amount);
        profile.wallet += initiative.amount;
        // The fake permit has no durable gameplay use and is not an inventory item.
        setup.SocialActions.modifyRelation(person, { familiarity: 2, affinity: 1 });
        result.text = setup.SocialActions.line(
            person,
            "npcScamAccepted",
            actionId,
            { amount: initiative.amount }
        );
    } else if (actionId === "npc:scam:inspect") {
        initiative.inspected = true;
        const dishonesty = 100 - (Number(person.personality && person.personality.honesty) || 50);
        const score = setup.NPC.playerSkillValue("instinct") * 10
            + setup.SocialActions.randomVariation(person, actionId, 7)
            - dishonesty * 0.12;
        if (score >= 9) {
            setup.SocialActions.modifyRelation(person, { trust: -3, respect: 2 });
            initiative.resolved = true;
            result.text = setup.SocialActions.line(person, "npcScamInspectSuccess", actionId);
        } else {
            result.keepInitiative = true;
            result.text = setup.SocialActions.line(person, "npcScamInspectFailure", actionId);
        }
    } else if (actionId === "npc:scam:refuse") {
        result.text = setup.SocialActions.line(person, "npcScamRefused", actionId);
    } else if (actionId === "npc:intimidation:yield") {
        setup.SocialActions.modifyRelation(person, { respect: -4, fear: -2 });
        result.text = setup.SocialActions.line(person, "npcIntimidationYield", actionId);
    } else if (actionId === "npc:intimidation:stand") {
        const localModifier = setup.Reputation.district
            ? setup.Reputation.district.interactionModifier(person, { action: "standGround", context: "social" })
            : 0;
        const score = setup.NPC.playerSkillValue("composure") * 10 + (Number(relation.respect) || 0) * 0.1 + localModifier + setup.SocialActions.randomVariation(person, actionId, 7) - (Number(person.personality && person.personality.aggression) || 50) * 0.15;
        if (score >= 8) {
            setup.SocialActions.modifyRelation(person, { respect: 4, fear: 2 });
            result.text = setup.SocialActions.line(person, "npcIntimidationStandSuccess", actionId);
        } else {
            setup.SocialActions.modifyRelation(person, { respect: -3, affinity: -2 });
            result.text = setup.SocialActions.line(person, "npcIntimidationStandFailure", actionId);
        }
    } else if (actionId === "npc:rumor:ignore") {
        setup.Reputation.bastion.change(-2, "rumorIgnored");
        if (setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -2, "rumorIgnored");
        result.text = setup.SocialActions.line(person, "npcRumorIgnored", actionId);
    } else if (actionId === "npc:rumor:persuade") {
        const localModifier = setup.Reputation.district
            ? setup.Reputation.district.interactionModifier(person, { action: "persuade", context: "social" })
            : 0;
        const score = setup.NPC.playerSkillValue("empathy") * 10 + (Number(relation.trust) || 0) * 0.15 + localModifier + setup.SocialActions.randomVariation(person, actionId, 7) - (Number(person.personality && person.personality.suspicion) || 50) * 0.12;
        if (score >= 9) {
            setup.SocialActions.modifyRelation(person, { respect: 2 });
            result.text = setup.SocialActions.line(person, "npcRumorPersuadeSuccess", actionId);
        } else {
            setup.Reputation.bastion.change(-2, "rumorPersuasionFailed");
            if (setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -2, "rumorPersuasionFailed");
            setup.SocialActions.modifyRelation(person, { affinity: -2 });
            result.text = setup.SocialActions.line(person, "npcRumorPersuadeFailure", actionId);
        }
    }

    if (!result.keepInitiative) initiative.resolved = true;
    if (setup.NPCMemory && typeof setup.NPCMemory.noteInitiativeResponse === "function") {
        setup.NPCMemory.noteInitiativeResponse(person, actionId);
    }
    return result;
};
