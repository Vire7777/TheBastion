"use strict";

/*
 * SOUPIR: The Bastion — CentralSquare interface extension.
 * Rumours, stall, games and workplace roster views.
 */

setup.CentralSquare.openRumoursModal = function () { return setup.Rumours.openKnowledge(); };

setup.CentralSquare.renderStallModal = function (content) {
    const state = setup.CentralSquare.ensure();
    const summary = document.createElement("p");
    summary.textContent = setup.t("central.stall.status", {
        stock: state.stall.stock.length,
        sales: state.stall.sales,
        revenue: state.stall.revenue
    });
    content.appendChild(summary);

    if (state.stall.pendingOffer) {
        const offer = state.stall.pendingOffer;
        const box = document.createElement("section");
        box.className = "central-pending-offer";
        const text = document.createElement("p");
        text.textContent = setup.t("central.stall.pending", {
            item: setup.CentralSquare.itemName(offer.itemId),
            asking: offer.asking,
            offer: offer.offer
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CentralSquare.addButton(actions, setup.t("central.stall.accept"), () => {
            setup.CentralSquare.acceptStallOffer();
            setup.CentralSquare.openStallModal();
        });
        setup.CentralSquare.addButton(actions, setup.t("central.stall.counter"), () => {
            setup.CentralSquare.counterStallOffer();
            setup.CentralSquare.openStallModal();
        });
        setup.CentralSquare.addButton(actions, setup.t("central.stall.refuse"), () => {
            setup.CentralSquare.refuseStallOffer();
            setup.CentralSquare.openStallModal();
        });
        box.append(text, actions);
        content.appendChild(box);
    }

    const stockTitle = document.createElement("h3");
    stockTitle.textContent = setup.t("central.stall.stockTitle");
    content.appendChild(stockTitle);
    if (state.stall.stock.length === 0) {
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = setup.t("central.stall.stockEmpty");
        content.appendChild(empty);
    } else {
        state.stall.stock.forEach((entry, index) => {
            const row = document.createElement("div");
            row.className = "central-stall-row";
            const label = document.createElement("span");
            label.textContent = setup.t("central.stall.stockEntry", {
                item: setup.CentralSquare.itemName(entry.id),
                price: entry.price
            });
            row.appendChild(label);
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.CentralSquare.addButton(actions, "-", () => {
                setup.CentralSquare.adjustStallPrice(index, -1);
                setup.CentralSquare.openStallModal();
            }, { disabled: Boolean(state.stall.pendingOffer) });
            setup.CentralSquare.addButton(actions, "+", () => {
                setup.CentralSquare.adjustStallPrice(index, 1);
                setup.CentralSquare.openStallModal();
            }, { disabled: Boolean(state.stall.pendingOffer) });
            setup.CentralSquare.addButton(actions, setup.t("central.stall.return"), () => {
                setup.CentralSquare.returnStallItem(index);
                setup.CentralSquare.openStallModal();
            }, { disabled: Boolean(state.stall.pendingOffer) });
            row.appendChild(actions);
            content.appendChild(row);
        });
    }

    const inventoryTitle = document.createElement("h3");
    inventoryTitle.textContent = setup.t("central.stall.inventoryTitle");
    content.appendChild(inventoryTitle);
    const counts = setup.CentralSquare.inventoryCounts();
    const stockable = Object.keys(counts).filter(id => {
        const item = setup.CentralSquare.item(id);
        return item && item.type === "item";
    });
    if (setup.ArtCareer) setup.ArtCareer.homeWorks().forEach(work => {
        const row = document.createElement("div"); row.className = "central-stall-row";
        const label = document.createElement("span"); label.textContent = setup.ArtCareer.name(work);
        row.appendChild(label);
        setup.CentralSquare.addButton(row, setup.t("central.stall.stockAction"), () => {
            setup.ArtCareer.toStall(work.id); setup.CentralSquare.openStallModal();
        }, {disabled:Boolean(state.stall.pendingOffer)});
        content.appendChild(row);
    });
    if (stockable.length === 0 && (!setup.ArtCareer || !setup.ArtCareer.homeWorks().length)) {
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = setup.t("central.stall.inventoryEmpty");
        content.appendChild(empty);
    } else {
        stockable.forEach(id => {
            const row = document.createElement("div");
            row.className = "central-stall-row";
            const label = document.createElement("span");
            label.textContent = `${setup.CentralSquare.itemName(id)} x${counts[id]}`;
            row.appendChild(label);
            setup.CentralSquare.addButton(row, setup.t("central.stall.stockAction"), () => {
                setup.CentralSquare.stockStallItem(id);
                setup.CentralSquare.openStallModal();
            }, { disabled: Boolean(state.stall.pendingOffer) });
            content.appendChild(row);
        });
    }

    if (state.lastResult) {
        setup.CentralSquare.renderResult(content, state);
    }
};

setup.CentralSquare.openStallModal = function () {
    setup.GameModal.open(setup.t("central.stall.title"), content => {
        setup.CentralSquare.renderStallModal(content);
    }, "central-stall-modal");
};

setup.CentralSquare.renderTwentyOneModal = function (content) {
    const state = setup.CentralSquare.ensure();
    const game = state.games.twentyOne;
    const money = document.createElement("p");
    money.textContent = setup.t("central.game.tokens", { tokens: Number(setup.Economy.tokens()) || 0 });
    content.appendChild(money);

    if (!game) {
        const intro = document.createElement("p");
        intro.textContent = setup.t("central.game.twentyOne.rules");
        content.appendChild(intro);
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        [1, 2, 3].forEach(stake => {
            setup.CentralSquare.addButton(actions, setup.t("central.game.stake", { stake }), () => {
                setup.CentralSquare.startTwentyOne(stake);
                setup.CentralSquare.openTwentyOneModal();
            }, { disabled: Number(setup.Economy.tokens()) < stake });
        });
        content.appendChild(actions);
        return;
    }

    const table = document.createElement("div");
    table.className = "central-game-table";
    const dealer = document.createElement("p");
    const showDealer = game.status === "finished";
    const dealerCards = showDealer
        ? game.dealer.map(setup.CentralSquare.cardLabel).join(" ")
        : `${setup.CentralSquare.cardLabel(game.dealer[0])} ?`;
    dealer.textContent = setup.t("central.game.twentyOne.dealer", {
        cards: dealerCards,
        value: showDealer ? setup.CentralSquare.handValue(game.dealer) : "?"
    });
    const player = document.createElement("p");
    player.textContent = setup.t("central.game.twentyOne.player", {
        cards: game.player.map(setup.CentralSquare.cardLabel).join(" "),
        value: setup.CentralSquare.handValue(game.player)
    });
    table.append(dealer, player);
    content.appendChild(table);

    const actions = document.createElement("div");
    actions.className = "central-inline-actions";
    if (game.status === "playing") {
        setup.CentralSquare.addButton(actions, setup.t("central.game.twentyOne.hit"), () => {
            setup.CentralSquare.hitTwentyOne();
            setup.CentralSquare.openTwentyOneModal();
        });
        setup.CentralSquare.addButton(actions, setup.t("central.game.twentyOne.stand"), () => {
            setup.CentralSquare.standTwentyOne();
            setup.CentralSquare.openTwentyOneModal();
        });
    } else {
        const result = document.createElement("p");
        result.className = "central-game-result";
        result.textContent = setup.t(game.resultKey, { stake: game.stake });
        content.appendChild(result);
        setup.CentralSquare.addButton(actions, setup.t("central.game.playAgain"), () => {
            setup.CentralSquare.clearTwentyOne();
            setup.CentralSquare.openTwentyOneModal();
        });
    }
    content.appendChild(actions);
};

setup.CentralSquare.openTwentyOneModal = function () {
    setup.GameModal.open(setup.t("central.game.twentyOne.title"), content => {
        setup.CentralSquare.renderTwentyOneModal(content);
    }, "central-game-modal");
};

setup.CentralSquare.renderDiceModal = function (content) {
    const state = setup.CentralSquare.ensure();
    const intro = document.createElement("p");
    intro.textContent = setup.t("central.game.dice.rules");
    content.appendChild(intro);
    const money = document.createElement("p");
    money.textContent = setup.t("central.game.tokens", { tokens: Number(setup.Economy.tokens()) || 0 });
    content.appendChild(money);

    if (state.games.diceLast) {
        const last = state.games.diceLast;
        const result = document.createElement("p");
        result.className = "central-game-result";
        result.textContent = setup.t(last.resultKey, {
            player: `${last.player[0]} + ${last.player[1]} = ${last.playerTotal}`,
            house: `${last.house[0]} + ${last.house[1]} = ${last.houseTotal}`,
            stake: last.stake
        });
        content.appendChild(result);
    }

    const actions = document.createElement("div");
    actions.className = "central-inline-actions";
    [1, 2, 3].forEach(stake => {
        setup.CentralSquare.addButton(actions, setup.t("central.game.stake", { stake }), () => {
            setup.CentralSquare.playDice(stake);
            setup.CentralSquare.openDiceModal();
        }, { disabled: Number(setup.Economy.tokens()) < stake });
    });
    content.appendChild(actions);
};

setup.CentralSquare.openDiceModal = function () {
    setup.GameModal.open(setup.t("central.game.dice.title"), content => {
        setup.CentralSquare.renderDiceModal(content);
    }, "central-game-modal");
};

setup.CentralSquare.renderWorkPerson = function (container, person, careerType) {
    const role = setup.CentralSquare.personCareerRole(person, careerType);
    const card = document.createElement("article");
    card.className = `work-person-card is-${role || "coworker"}`;
    const title = document.createElement("h4");
    title.textContent = setup.World.personName(person);
    const rank = document.createElement("p");
    rank.className = "work-person-rank";
    rank.textContent = `${setup.t(`central.work.role.${role || "coworker"}`)} — ${setup.CentralSquare.workRankLabel(person, careerType)}`;
    const relationLabel = document.createElement("p");
    relationLabel.className = "work-person-relation";
    relationLabel.textContent = setup.t("central.work.relations", {
        relation: setup.NPC.playerRelationLabel(person)
    });
    card.append(title, rank, relationLabel);

    const present = Number(setup.WorldState.locationId()) === setup.CentralSquare.LOCATION_ID
        && person.state
        && Number(person.state.currentLocation) === 4;
    const availability = present && setup.NPC && typeof setup.NPC.conversationAvailability === "function"
        ? setup.NPC.conversationAvailability(person)
        : { available: false };
    if (availability.available) {
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CentralSquare.addButton(actions, setup.t("central.work.talk"), () => {
            setup.GameModal.openConversation(person.id);
        });
        card.appendChild(actions);
    }
    container.appendChild(card);
};

setup.CentralSquare.renderWorkCareer = function (content, careerType) {
    const state = setup.CentralSquare.ensure();
    const data = setup.CentralSquare.careerData(careerType, state);
    const career = data.career;
    if (career.grade < 0) return;
    const grade = data.grades[career.grade];
    const experience = careerType === "courier" ? career.routes : career.shifts;
    const supervisor = careerType === "courier"
        ? setup.CentralSquare.courierSupervisor()
        : setup.CentralSquare.marketSupervisor();

    const makeSection = (title, className = "") => {
        const section = document.createElement("section");
        section.className = `record-modal-section work-info-card ${className}`.trim();
        const heading = document.createElement("h3");
        heading.textContent = title;
        section.appendChild(heading);
        content.appendChild(section);
        return section;
    };
    const addWorkDetail = (dl, label, value) => {
        const term = document.createElement("dt");
        const detail = document.createElement("dd");
        term.textContent = label;
        detail.textContent = value;
        dl.append(term, detail);
    };

    const overview = makeSection(setup.t(`central.work.${careerType}.title`), "work-card-overview");
    const summary = document.createElement("dl");
    summary.className = "record-modal-details work-record-details";
    addWorkDetail(summary, setup.t("central.work.grade"), setup.t(`${data.gradePrefix}.${career.grade}`));
    addWorkDetail(summary, setup.t("central.work.daysWorked"), String(experience));
    addWorkDetail(
        summary,
        setup.t("central.work.assessment"),
        setup.t(`central.work.assessment.${setup.Careers.assessmentKey(career.standing)}`)
    );
    addWorkDetail(
        summary,
        setup.t("central.work.supervisorTrust"),
        supervisor ? setup.NPC.playerRelationLabel(supervisor) : setup.t("ui.unknown")
    );
    overview.appendChild(summary);

    const termsSection = makeSection(setup.t("central.work.termsTitle"), "work-card-terms");
    const terms = document.createElement("dl");
    terms.className = "record-modal-details work-record-details";
    addWorkDetail(terms, setup.t("central.work.basePay"), `${grade.salary} ${setup.t("central.tokens")}`);
    addWorkDetail(terms, setup.t("central.work.serviceLength"), setup.t("central.work.hoursValue", { hours: grade.duration / 60 }));
    if (careerType === "courier") {
        addWorkDetail(terms, setup.t("central.work.tipPotential"), `${grade.tips || 0} ${setup.t("central.tokens")}`);
    } else {
        addWorkDetail(terms, setup.t("central.work.ration"), String(grade.ration || 0));
        addWorkDetail(terms, setup.t("central.work.commission"), `${grade.commission || 0} ${setup.t("central.tokens")}`);
    }
    termsSection.appendChild(terms);

    const skillsSection = makeSection(setup.t("central.work.importantSkills"), "work-card-skills");
    const skills = document.createElement("ul");
    skills.className = "central-requirements";
    grade.skills.forEach(id => {
        const item = document.createElement("li");
        item.textContent = setup.t("central.work.skillCurrent", {
            skill: setup.t(`skill.${id}.name`, {}, id),
            value: setup.CentralSquare.skill(id)
        });
        skills.appendChild(item);
    });
    skillsSection.appendChild(skills);

    const advancementSection = makeSection(setup.t("central.work.advancement"), "work-card-advancement");
    const nextGrade = career.grade + 1;
    const requirements = careerType === "courier"
        ? setup.CentralSquare.courierPromotionRequirements(nextGrade)
        : setup.CentralSquare.marketPromotionRequirements(nextGrade);
    if (requirements && data.grades[nextGrade]) {
        const next = document.createElement("p");
        next.textContent = setup.t("central.work.nextGrade", {
            grade: setup.t(`${data.gradePrefix}.${nextGrade}`)
        });
        advancementSection.appendChild(next);
        setup.CentralSquare.renderRequirements(advancementSection, requirements, careerType);
    } else {
        const top = document.createElement("p");
        top.textContent = setup.t("central.work.topGrade");
        advancementSection.appendChild(top);
    }

    if (career.pendingPromotion !== null) {
        const offerSection = makeSection(setup.t("central.work.offerTitle"), "work-card-offer");
        const offer = document.createElement("div");
        offer.className = "work-promotion-offer";
        const offerText = document.createElement("p");
        offerText.textContent = setup.t("central.work.promotionOffer", {
            supervisor: supervisor ? setup.World.personName(supervisor) : setup.t("central.work.supervisorUnknown"),
            grade: setup.t(`${data.gradePrefix}.${career.pendingPromotion}`)
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.CentralSquare.addButton(actions, setup.t("central.work.acceptPromotion"), () => {
            setup.CentralSquare.acceptPromotion(careerType);
            setup.Work.open();
        }, { className: "is-highlighted" });
        setup.CentralSquare.addButton(actions, setup.t("central.work.declinePromotion"), () => {
            setup.CentralSquare.declinePromotion(careerType);
            setup.Work.open();
        });
        offer.append(offerText, actions);
        offerSection.appendChild(offer);
    }

    const teamSection = makeSection(setup.t("central.work.team"), "work-card-team");
    const grid = document.createElement("div");
    grid.className = "work-team-grid";
    setup.CentralSquare.careerPeople(careerType).forEach(person => {
        setup.CentralSquare.renderWorkPerson(grid, person, careerType);
    });
    teamSection.appendChild(grid);
};

