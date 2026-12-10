"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CentralSquare.publicConversationParticipants = function () {
    return setup.Utils.shuffle(setup.CentralSquare.presentPeople())
        .slice(0, Math.min(3, setup.CentralSquare.presentPeople().length));
};

setup.CentralSquare.openDubiousCharmOffer = function (seller, participants) {
    const price = setup.Utils.randomInt(4, 8);
    const sellerName = setup.NPC.revealPublicName(seller);
    setup.GameModal.open(setup.t("central.conversation.offer.title"), content => {
        const text = document.createElement("p");
        text.className = "central-modal-lead";
        text.textContent = setup.t("central.conversation.offer.description", {
            seller: sellerName,
            price
        });
        content.appendChild(text);
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CentralSquare.addButton(actions, setup.t("central.conversation.offer.buy", { price }), () => {
            if ((Number(setup.Economy.tokens()) || 0) < price || (setup.Inventory && !setup.Inventory.canAdd(1))) return;
            setup.Economy.changeTokens(-(price));
            setup.Inventory.addItem("wire", { silent: true }); // The dubious charm contains reusable copper wire.
            setup.SocialActions.changeRelation(seller, { familiarity: 4, affinity: 1, trust: 1 });
            setup.CentralSquare.setResult("central.result.conversationCharmBought", { seller: sellerName, price }, "neutral");
            setup.GameModal.close({ silent: true });
            setup.CentralSquare.refresh();
        }, { disabled: (Number(setup.Economy.tokens()) || 0) < price || (setup.Inventory && !setup.Inventory.canAdd(1)), className: "is-highlighted" });
        setup.CentralSquare.addButton(actions, setup.t("central.conversation.offer.refuse"), () => {
            setup.SocialActions.changeRelation(seller, { familiarity: 2 });
            setup.CentralSquare.setResult("central.result.conversationCharmRefused", { seller: sellerName }, "neutral");
            setup.GameModal.close({ silent: true });
            setup.CentralSquare.refresh();
        });
        content.appendChild(actions);
    }, "central-conversation-offer-modal");
    return "modal";
};


setup.CentralSquare.employmentDiscovery = function () {
    return setup.CentralSquare.ensure().employmentDiscovery;
};

setup.CentralSquare.careerLead = function (careerType) {
    const discovery = setup.CentralSquare.employmentDiscovery();
    return discovery.careerLeads && discovery.careerLeads[careerType]
        ? discovery.careerLeads[careerType]
        : null;
};

setup.CentralSquare.careerEmployer = function (careerType) {
    const lead = setup.CentralSquare.careerLead(careerType);
    if (lead && lead.employerId && setup.NPC && typeof setup.NPC.personById === "function") {
        const assigned = setup.NPC.personById(lead.employerId);
        if (assigned && assigned.alive) return assigned;
    }
    const employer = careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();
    if (lead && employer) lead.employerId = employer.id;
    return employer || null;
};

setup.CentralSquare.careerEmployerIsPresent = function (careerType) {
    const employer = setup.CentralSquare.careerEmployer(careerType);
    if (!employer || !employer.alive || Number(employer.state && employer.state.currentLocation) !== 4) {
        return false;
    }
    /* Keep the work panel aligned with the conversation modal. A person in a
       private or nested venue of the district is not actually visible from
       the public square and must therefore appear unavailable here too. */
    if (setup.NPC && typeof setup.NPC.isVisibleToPlayer === "function") {
        return setup.NPC.isVisibleToPlayer(employer);
    }
    return !(employer.state && employer.state.currentVenue);
};

setup.CentralSquare.discoverCareerLead = function (careerType, source) {
    if (!["market", "courier"].includes(careerType)) return false;
    const lead = setup.CentralSquare.careerLead(careerType);
    const employer = setup.CentralSquare.careerEmployer(careerType);
    if (!lead || !employer || lead.discovered) return false;
    if (source === "observation" && !setup.CentralSquare.careerEmployerIsPresent(careerType)) return false;

    lead.discovered = true;
    lead.source = source === "observation" ? "observation" : "rumour";
    lead.employerId = employer.id;
    lead.identified = lead.source === "observation";
    lead.urgency = setup.Utils.randomInt(lead.source === "observation" ? 4 : 1, lead.source === "observation" ? 8 : 6);
    lead.applicationStage = "ready";
    lead.refusalDay = 0;
    lead.doubtQuestion = null;

    if (lead.source === "rumour") {
        setup.CentralSquare.setResult("central.result.workDiscovery.career.rumour", {
            name: setup.CentralSquare.fullName(employer),
            job: setup.t(`central.recruitment.job.${careerType}`)
        }, "neutral");
    } else {
        setup.CentralSquare.setResult("central.result.workDiscovery.career.observation", {
            person: setup.NPC.displayName(employer),
            job: setup.t(`central.recruitment.job.${careerType}`)
        }, "neutral");
    }
    return true;
};

setup.CentralSquare.discoverSmallJob = function (jobId, source) {
    const discovery = setup.CentralSquare.employmentDiscovery();
    const id = String(jobId || "");
    if (!discovery.smallJobPool.includes(id)
        || discovery.discoveredSmallJobs.includes(id)
        || discovery.claimedSmallJobs.includes(id)) return false;
    discovery.discoveredSmallJobs.push(id);
    discovery.smallJobSources[id] = source === "observation" ? "observation" : "rumour";
    setup.CentralSquare.setResult(`central.result.workDiscovery.small.${discovery.smallJobSources[id]}`, {
        job: setup.t(`central.job.${id}.title`)
    }, "neutral");
    return true;
};

setup.CentralSquare.availableDiscoveredSmallJobs = function () {
    const discovery = setup.CentralSquare.employmentDiscovery();
    if (!setup.CentralSquare.marketIsOpen()) return [];
    return discovery.discoveredSmallJobs.filter(id => (
        discovery.smallJobPool.includes(id) && !discovery.claimedSmallJobs.includes(id)
    ));
};

setup.CentralSquare.markSmallJobClaimed = function (jobId) {
    const discovery = setup.CentralSquare.employmentDiscovery();
    const id = String(jobId || "");
    if (!discovery.claimedSmallJobs.includes(id)) discovery.claimedSmallJobs.push(id);
};

setup.CentralSquare.tryDiscoverEmployment = function (source) {
    const discoveryChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
        ? setup.Difficulty.playerChance(58)
        : 58;
    if (!setup.CentralSquare.marketIsOpen() || setup.Utils.randomInt(1, 100) > discoveryChance) return false;
    const discovery = setup.CentralSquare.employmentDiscovery();
    const candidates = [];

    if (!setup.Careers || typeof setup.Careers.hasActive !== "function" || !setup.Careers.hasActive()) {
        ["market", "courier"].forEach(careerType => {
            const lead = discovery.careerLeads[careerType];
            if (!lead.discovered && setup.CentralSquare.careerEmployer(careerType)) {
                if (source !== "observation" || setup.CentralSquare.careerEmployerIsPresent(careerType)) {
                    candidates.push({ kind: "career", id: careerType });
                }
            }
        });
    }

    discovery.smallJobPool.forEach(id => {
        if (!discovery.discoveredSmallJobs.includes(id) && !discovery.claimedSmallJobs.includes(id)) {
            candidates.push({ kind: "small", id });
        }
    });

    if (candidates.length === 0) return false;
    const selected = setup.Utils.pick(candidates);
    return selected.kind === "career"
        ? setup.CentralSquare.discoverCareerLead(selected.id, source)
        : setup.CentralSquare.discoverSmallJob(selected.id, source);
};

setup.CentralSquare.joinConversation = function () {
    if (!setup.CentralSquare.canJoinPublicConversation()) {
        setup.CentralSquare.setResult("central.result.conversationNeedPeople", {}, "bad");
        return false;
    }

    const participants = setup.CentralSquare.publicConversationParticipants();
    const visibleNames = participants.map(person => setup.NPC.displayName(person)).join(", ");
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolveGroup === "function"
        ? setup.InteractionResolution.resolveGroup(participants, {
            action: "joinPublicConversation",
            context: "social",
            difficulty: 4,
            randomRange: 5,
            skills: null,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };

    setup.CentralSquare.advanceAction(30, 0, 1, 0, { source: "ambient", spontaneousOpportunity: true });

    if (resolution.outcome === "disaster" || resolution.outcome === "failure") {
        participants.forEach(person => setup.SocialActions.changeRelation(person, {
            familiarity: 2,
            affinity: -2,
            trust: -1,
            respect: -1
        }));
        setup.PlayerState.adjustStress(2);
        setup.CentralSquare.setResult("central.result.conversationHostile", { names: visibleNames }, "bad");
        return false;
    }
    if (resolution.outcome === "partial") {
        participants.forEach(person => setup.SocialActions.changeRelation(person, {
            familiarity: 2,
            affinity: -1
        }));
        setup.CentralSquare.setResult("central.result.conversationDismissed", { names: visibleNames }, "bad");
        return false;
    }

    participants.forEach(person => setup.SocialActions.changeRelation(person, {
        familiarity: 3,
        affinity: 1,
        trust: 1
    }));

    const eventRoll = setup.Utils.randomInt(1, 100);
    const dubiousOfferLimit = setup.Difficulty.adverseChance(18);
    const nameDisclosureLimit = Math.min(96, dubiousOfferLimit + setup.Difficulty.playerChance(20, { scale: 0.5 }));
    const workDisclosureLimit = Math.min(98, nameDisclosureLimit + setup.Difficulty.playerChance(20, { scale: 0.5 }));
    if (eventRoll <= dubiousOfferLimit) {
        return setup.CentralSquare.openDubiousCharmOffer(setup.Utils.pick(participants), participants);
    }

    if (eventRoll <= nameDisclosureLimit) {
        const unknownName = participants.find(person => !setup.NPC.isFullNameKnown(person));
        const person = unknownName || setup.Utils.pick(participants);
        const name = setup.NPC.revealPublicName(person);
        setup.CentralSquare.setResult("central.result.conversationLearnName", { names: visibleNames, name }, "good");
        return true;
    }

    if (eventRoll <= workDisclosureLimit) {
        const unknownJob = participants.find(person => !setup.NPC.isOccupationKnown(person));
        const person = unknownJob || setup.Utils.pick(participants);
        const fact = setup.NPC.revealPublicOccupation(person);
        setup.CentralSquare.setResult("central.result.conversationLearnWork", {
            names: visibleNames,
            person: fact.name,
            job: fact.job
        }, "good");
        return true;
    }

    if (eventRoll <= 74) {
        const candidates = setup.Utils.shuffle(participants);
        let fact = null;
        while (candidates.length > 0 && !fact) fact = setup.NPC.publicFamilyFact(candidates.pop());
        if (fact) {
            setup.CentralSquare.setResult("central.result.conversationLearnRelation", {
                names: visibleNames,
                person: fact.person,
                target: fact.target,
                role: fact.role
            }, "good");
            return true;
        }
    }

    if (eventRoll <= 90) {
        const fact = setup.NPC.publicThirdPartyFact(participants);
        if (fact && fact.kind === "occupation") {
            setup.CentralSquare.setResult("central.result.conversationThirdPartyWork", {
                names: visibleNames,
                person: fact.name,
                job: fact.job
            }, "good");
            return true;
        }
        if (fact) {
            setup.CentralSquare.setResult("central.result.conversationThirdPartyName", {
                names: visibleNames,
                person: fact.name
            }, "good");
            return true;
        }
    }

    /* A successful public conversation must always reveal something or
       trigger a concrete social event.  When no usable personal fact remains,
       the dubious-offer event is used instead of a generic empty result. */
    return setup.CentralSquare.openDubiousCharmOffer(setup.Utils.pick(participants), participants);
};

setup.CentralSquare.performOnSquare = function () {
    const state = setup.CentralSquare.ensure();
    const today = Number(setup.WorldState.currentDay()) || 1;
    /* The crowd tires of the same act. Refreshing the passage cannot reset it. */
    const performances = Number(state.performanceDay) === today ? Number(state.performancesToday) || 0 : 0;
    if (performances >= 3) {
        setup.CentralSquare.setResult("central.result.performanceFailure", {}, "bad");
        return false;
    }
    if (!setup.CentralSquare.canFitBeforeClose(45)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }
    const audience = setup.World && typeof setup.World.presentPeople === "function"
        ? setup.Utils.shuffle(setup.World.presentPeople()).slice(0, 3)
        : [];
    const resolution = audience.length > 0
        && setup.InteractionResolution
        && typeof setup.InteractionResolution.resolveGroup === "function"
        ? setup.InteractionResolution.resolveGroup(audience, {
            action: "performance",
            context: "social",
            difficulty: 6,
            skills: { reasoning: 8, oratory: 8 },
            randomRange: 5,
            threshold: 0,
            slope: 2
        })
        : { outcome: "failure", success: false };
    setup.CentralSquare.advanceAction(45, { intensity: "moderate", heat: "warm", skills: ["oratory", "reasoning"] });
    state.performanceDay = today;
    state.performancesToday = performances + 1;
    if (resolution.success) {
        const pay = setup.Utils.randomInt(
            resolution.outcome === "exceptional" ? 4 : 2,
            resolution.outcome === "exceptional" ? 7 : 6
        );
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + Math.max(0, pay - performances * 2));
        const actualPay = Math.max(0, pay - performances * 2);
        audience.forEach(person => setup.SocialActions.changeRelation(person, {
            familiarity: 2,
            affinity: resolution.outcome === "exceptional" ? 2 : 1,
            respect: resolution.outcome === "exceptional" ? 2 : 1
        }));
        setup.CentralSquare.setResult("central.result.performanceSuccess", { pay: actualPay }, "good");
        return true;
    }
    audience.forEach(person => setup.SocialActions.changeRelation(person, {
        familiarity: 2,
        affinity: resolution.outcome === "disaster" ? -2 : -1,
        respect: resolution.outcome === "disaster" ? -1 : 0
    }));
    setup.CentralSquare.setResult("central.result.performanceFailure", {}, "bad");
    return false;
};


setup.CentralSquare.listenRumours = function () {
    if (!setup.CentralSquare.canListenRumours()) {
        setup.CentralSquare.setResult("central.result.rumoursNeedPeople", {}, "bad");
        return false;
    }
    const result = setup.Rumours.listen(4);
    if (result && result.kind === "workLead") return true;
    setup.CentralSquare.setResult("central.result.rumour", {
        rumour: result && result.text ? result.text : setup.t("rumour.listen.none")
    }, "neutral");
    return true;
};

setup.CentralSquare.observeSquare = function () {
    const state = setup.CentralSquare.ensure();
    setup.CentralSquare.advanceAction(30, 0, 1, 0, { source: "ambient", spontaneousOpportunity: true });
    if (setup.CentralSquare.tryDiscoverEmployment("observation")) {
        return true;
    }
    const eventId = setup.Utils.randomInt(1, 8);
    const observation = setup.CentralSquare.skill("observation");
    const persuasion = setup.CentralSquare.skill("persuasion");
    const supervisor = setup.CentralSquare.marketSupervisor();
    const values = {};
    let tone = "neutral";

    if (eventId === 2) {
        state.stock.rondePortion = (Number(state.stock.rondePortion) || 0) + setup.Utils.randomInt(1, 3);
    } else if (eventId === 3) {
        setup.PlayerState.adjustStress(2);
    } else if (eventId === 4) {
        const difficultyRoll = setup.Difficulty && typeof setup.Difficulty.rollModifier === "function"
            ? setup.Difficulty.rollModifier()
            : 0;
        const credibility = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.credibilityScore === "function"
            ? setup.Reputation.context.credibilityScore(supervisor, 4)
            : 0;
        const success = (observation * 14) + (persuasion * 5) + setup.Utils.randomInt(0, 45) + difficultyRoll + Math.round(credibility * 0.18) >= 40;
        if (success) {
            setup.SocialActions.changeRelation(supervisor, { familiarity: 3, trust: 2, respect: 2 });
            tone = "good";
        } else {
            const loss = Math.min(Number(setup.Economy.tokens()) || 0, 1);
            setup.Economy.changeTokens(-(loss));
            setup.SocialActions.changeRelation(supervisor, { familiarity: 3, trust: -2 });
            values.loss = loss;
            tone = "bad";
        }
        values.outcome = setup.t(success ? "central.event.4.success" : "central.event.4.failure", values);
    } else if (eventId === 7) {
        Object.keys(state.stock).forEach(id => {
            state.stock[id] = Math.max(0, Number(state.stock[id]) - setup.Utils.randomInt(0, 1));
        });
    } else if (eventId === 8) {
        const findChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(35)
            : 35;
        const found = observation >= 1 || setup.Utils.randomInt(1, 100) <= findChance;
        if (found) {
            const gain = setup.Utils.randomInt(1, 3);
            setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + gain);
            values.gain = gain;
            tone = "good";
        }
        values.outcome = setup.t(found ? "central.event.8.success" : "central.event.8.failure", values);
    }

    setup.CentralSquare.setResult(`central.event.${eventId}`, values, tone);
};

setup.CentralSquare.openStall = function () {
    const state = setup.CentralSquare.ensure();
    if (!state.stall.owned) {
        setup.CentralSquare.setResult("central.result.noStall", {}, "bad");
        return false;
    }
    if (state.stall.pendingOffer) {
        setup.CentralSquare.setResult("central.result.pendingOffer", {}, "bad");
        return false;
    }
    if (state.stall.stock.length === 0) {
        setup.CentralSquare.setResult("central.result.emptyStall", {}, "bad");
        return false;
    }
    if (!setup.CentralSquare.canFitBeforeClose(60)) {
        setup.CentralSquare.setResult("central.result.tooLate", {}, "bad");
        return false;
    }

    setup.CentralSquare.advanceAction(60, { intensity: "light", heat: "warm", skills: ["persuasion", "appraisal"] });
    const index = setup.Utils.randomInt(0, state.stall.stock.length - 1);
    const entry = state.stall.stock[index];
    const item = setup.CentralSquare.item(entry.id);
    const artwork = entry.artId && setup.ArtCareer ? setup.ArtCareer.work(entry.artId) : null;
    const fair = item ? item.basePrice : (artwork ? setup.ArtCareer.value(artwork) : entry.price);
    const ratio = entry.price / Math.max(1, fair);
    const artBuyers = artwork && setup.ArtCareer ? setup.ArtCareer.buyers(entry.price) : null;
    const buyer = artBuyers ? (artBuyers.length ? setup.Utils.pick(artBuyers) : null) : setup.CentralSquare.stallBuyer();
    if (artwork && !buyer) {
        setup.CentralSquare.setResult("central.result.stallNoCustomer", {
            item: setup.CentralSquare.itemName(entry.id), price: entry.price
        }, "bad");
        return false;
    }
    const resolution = setup.InteractionResolution && typeof setup.InteractionResolution.resolve === "function"
        ? setup.InteractionResolution.resolve(buyer, {
            action: "stallSale",
            context: "social",
            difficulty: Math.max(0, Math.round((ratio - 1) * 28)),
            skills: { persuasion: 5, commerce: 4, appraisal: 3 },
            professionalStanding: state.marketCareer.standing,
            randomRange: 4,
            threshold: 0,
            slope: 2
        })
        : { outcome: "partial", success: false };

    if (resolution.success) {
        if (!setup.CentralSquare.completeStallSale(index, entry.price, buyer)) return false;
        setup.SocialActions.changeRelation(buyer, {
            familiarity: 1,
            trust: resolution.outcome === "exceptional" ? 1 : 0,
            respect: resolution.outcome === "exceptional" ? 1 : 0
        });
        setup.CentralSquare.setResult("central.result.stallDirectSale", {
            item: setup.CentralSquare.itemName(entry.id),
            price: entry.price
        }, "good");
        return true;
    }

    if (resolution.outcome === "partial" && ratio <= 2.2) {
        const offer = Math.max(1, Math.min(entry.price - 1, Math.round(entry.price * (0.68 + (setup.RNG.next("central-stall-offer") * 0.18)))));
        state.stall.pendingOffer = {
            index,
            offer,
            asking: entry.price,
            itemId: entry.id,
            buyerId: buyer && buyer.id ? buyer.id : null
        };
        setup.SocialActions.changeRelation(buyer, { familiarity: 1 });
        setup.CentralSquare.setResult("central.result.stallHaggle", {
            item: setup.CentralSquare.itemName(entry.id),
            asking: entry.price,
            offer
        }, "neutral");
        return true;
    }

    setup.SocialActions.changeRelation(buyer, {
        familiarity: 1,
        affinity: resolution.outcome === "disaster" ? -1 : 0
    });
    setup.CentralSquare.setResult("central.result.stallNoCustomer", {
        item: setup.CentralSquare.itemName(entry.id),
        price: entry.price
    }, "bad");
    return false;
};

setup.CentralSquare.newDeck = function () {
    const suits = ["spades", "hearts", "diamonds", "clubs"];
    const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
    const deck = [];
    suits.forEach(suit => ranks.forEach(rank => deck.push({ suit, rank })));
    return setup.Utils.shuffle(deck);
};

setup.CentralSquare.cardValue = function (rank) {
    if (["J", "Q", "K"].includes(rank)) {
        return 10;
    }
    if (rank === "A") {
        return 11;
    }
    return Number(rank) || 0;
};

setup.CentralSquare.handValue = function (hand) {
    let total = (hand || []).reduce((sum, card) => sum + setup.CentralSquare.cardValue(card.rank), 0);
    let aces = (hand || []).filter(card => card.rank === "A").length;
    while (total > 21 && aces > 0) {
        total -= 10;
        aces -= 1;
    }
    return total;
};

setup.CentralSquare.cardLabel = function (card) {
    return `${card.rank}${setup.t(`central.game.suit.${card.suit}`)}`;
};

setup.CentralSquare.startTwentyOne = function (stake) {
    const state = setup.CentralSquare.ensure();
    if (!setup.CentralSquare.playersCornerIsOpen()) {
        setup.CentralSquare.setResult("central.result.gamesClosed", {}, "bad");
        return false;
    }
    const amount = Number(stake) || 0;
    if (![1, 2, 3].includes(amount) || (Number(setup.Economy.tokens()) || 0) < amount) {
        setup.CentralSquare.setResult("central.result.notEnoughMoney", { price: amount }, "bad");
        return false;
    }
    setup.Economy.changeTokens(-(amount));
    const deck = setup.CentralSquare.newDeck();
    state.games.twentyOne = {
        stake: amount,
        deck,
        player: [deck.pop(), deck.pop()],
        dealer: [deck.pop(), deck.pop()],
        status: "playing",
        resultKey: null
    };
    setup.GameTime.advance(15);
    if (setup.CentralSquare.handValue(state.games.twentyOne.player) === 21) {
        setup.CentralSquare.standTwentyOne();
    }
    return true;
};

setup.CentralSquare.hitTwentyOne = function () {
    const game = setup.CentralSquare.ensure().games.twentyOne;
    if (!game || game.status !== "playing") {
        return false;
    }
    game.player.push(game.deck.pop());
    if (setup.CentralSquare.handValue(game.player) > 21) {
        game.status = "finished";
        game.resultKey = "central.game.twentyOne.bust";
    }
    return true;
};

setup.CentralSquare.standTwentyOne = function () {
    const game = setup.CentralSquare.ensure().games.twentyOne;
    if (!game || game.status !== "playing") {
        return false;
    }
    while (setup.CentralSquare.handValue(game.dealer) < 17) {
        game.dealer.push(game.deck.pop());
    }
    const player = setup.CentralSquare.handValue(game.player);
    const dealer = setup.CentralSquare.handValue(game.dealer);
    game.status = "finished";

    if (dealer > 21 || player > dealer) {
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + (game.stake * 2));
        game.resultKey = "central.game.twentyOne.win";
    } else if (player === dealer) {
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + game.stake);
        game.resultKey = "central.game.twentyOne.draw";
    } else {
        game.resultKey = "central.game.twentyOne.lose";
    }
    return true;
};

setup.CentralSquare.clearTwentyOne = function () {
    setup.CentralSquare.ensure().games.twentyOne = null;
};

setup.CentralSquare.playDice = function (stake) {
    const state = setup.CentralSquare.ensure();
    if (!setup.CentralSquare.playersCornerIsOpen()) {
        setup.CentralSquare.setResult("central.result.gamesClosed", {}, "bad");
        return false;
    }
    const amount = Number(stake) || 0;
    if (![1, 2, 3].includes(amount) || (Number(setup.Economy.tokens()) || 0) < amount) {
        setup.CentralSquare.setResult("central.result.notEnoughMoney", { price: amount }, "bad");
        return false;
    }
    setup.Economy.changeTokens(-(amount));
    setup.GameTime.advance(15);
    const player = [setup.Utils.randomInt(1, 6), setup.Utils.randomInt(1, 6)];
    const house = [setup.Utils.randomInt(1, 6), setup.Utils.randomInt(1, 6)];
    const playerTotal = player[0] + player[1];
    const houseTotal = house[0] + house[1];
    let resultKey;

    if (playerTotal > houseTotal) {
        setup.Economy.credit(amount * 2);
        resultKey = "central.game.dice.win";
    } else if (playerTotal === houseTotal) {
        setup.Economy.credit(amount);
        resultKey = "central.game.dice.draw";
    } else {
        resultKey = "central.game.dice.lose";
    }

    state.games.diceLast = { stake: amount, player, house, playerTotal, houseTotal, resultKey };
    return true;
};
