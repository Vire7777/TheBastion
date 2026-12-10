"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: interface.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.UpperDistrict.refresh = function () {
    return setup.Navigation.refresh("BastionUpperDistrict");
};

setup.UpperDistrict.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options || {});
};

setup.UpperDistrict.addInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.UpperDistrict.renderGroup = function (container, titleKey, descriptionKey) {
    return setup.DistrictUI.renderActionGroup(container, titleKey, descriptionKey);
};

setup.UpperDistrict.renderResult = function (container, state) {
    return setup.DistrictUI.renderResult(container, state);
};

setup.UpperDistrict.openSmallJobs = function () {
    setup.GameModal.open(setup.t("upper.jobs.title"), content => {
        const intro = document.createElement("p");
        intro.textContent = setup.t("upper.jobs.intro");
        content.appendChild(intro);
        const allIds = Object.keys(setup.UpperDistrict.SMALL_JOBS);
        const offered = setup.CasualWork.offerIds(13, allIds);
        if (setup.CasualWork.appendStatus(content, 13, allIds)) return;
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        offered.forEach(id => {
            const job = setup.UpperDistrict.SMALL_JOBS[id];
            if (!job) return;
            setup.UpperDistrict.addButton(actions, setup.t("upper.job.label", { job: setup.t(`upper.job.${id}.name`), minutes: job.duration, pay: job.pay }), () => {
                setup.GameModal.close({ silent: true });
                setup.UpperDistrict.doSmallJob(id);
            }, { disabled: !setup.CasualWork.canAccept(13, id, allIds) });
        });
        content.appendChild(actions);
    }, "upper-jobs-modal");
};

setup.UpperDistrict.renderGate = function (wrapper, state) {
    const summary = document.createElement("section"); summary.className = "central-summary upper-summary";
    setup.UpperDistrict.addInfo(summary, setup.t("upper.summary.access"), setup.t("upper.access.barred"));
    setup.UpperDistrict.addInfo(summary, setup.t("upper.summary.guardAttitude"), setup.t(`upper.guardAttitude.${state.suspicion >= 45 ? "hostile" : state.suspicion >= 15 ? "suspicious" : "watchful"}`));
    wrapper.appendChild(summary);
    setup.UpperDistrict.renderResult(wrapper, state);
    const gate = setup.UpperDistrict.renderGroup(wrapper, "upper.gate.group", "upper.gate.group.description");
    const retryMinutes = setup.UpperDistrict.gateRetryRemaining();
    const gateOptions = { disabled: !setup.UpperDistrict.canAttemptGate() };
    if (setup.UpperDistrict.professionalExcuseAvailable()) {
        setup.UpperDistrict.addButton(gate, setup.t("upper.gate.action.professional"), setup.UpperDistrict.tryProfessionalEntry, gateOptions);
    }
    const known = setup.UpperDistrict.knownResidentForBluff();
    if (known) setup.UpperDistrict.addButton(gate, setup.t("upper.gate.action.message", { name: setup.World.personName(known) }), setup.UpperDistrict.tryMessageBluff, gateOptions);
    if (retryMinutes > 0) {
        const retry = document.createElement("p"); retry.className = "upper-gate-hint";
        retry.textContent = setup.t("upper.gate.retry", { minutes: retryMinutes });
        gate.parentElement.appendChild(retry);
    }
    const hint = document.createElement("p"); hint.className = "upper-gate-hint"; hint.textContent = setup.t("upper.gate.invitationHint"); gate.parentElement.appendChild(hint);
    setup.UnderworldEthos?.renderPursuitGate?.(wrapper);
};

setup.UpperDistrict.renderDistrict = function (wrapper, state) {
    const summary = document.createElement("section"); summary.className = "central-summary upper-summary";
    const access = setup.t(`upper.access.${setup.UpperDistrict.accessKey()}`, {
        days: Math.max(1, Math.ceil((Number(state.invitation.expiresAt) - setup.UpperDistrict.absoluteMinute()) / 1440))
    });
    setup.UpperDistrict.addInfo(summary, setup.t("upper.summary.access"), access);
    setup.UpperDistrict.addInfo(summary, setup.t("upper.summary.reputation"), setup.t(`upper.reputation.${setup.Reputation.district.band(setup.Reputation.district.get(13))}`));
    const housing = setup.Housing.ensure();
    const localHotel = housing.assigned && housing.tenure === "hotel" && Number(housing.locationId) === setup.UpperDistrict.LOCATION_ID;
    const permanentResident = setup.UpperDistrict.isPermanentResident();
    setup.UpperDistrict.addInfo(summary, setup.t("upper.summary.property"), setup.t(setup.UpperDistrict.isOwner() ? "upper.residence.owned" : (permanentResident ? "upper.residence.rented" : (localHotel ? "upper.residence.hotel" : "upper.residence.none"))));
    wrapper.appendChild(summary);
    setup.UpperDistrict.renderResult(wrapper, state);

    const district = setup.UpperDistrict.renderGroup(wrapper, "upper.group.district", "upper.group.district.description");
    for (const [area, labelKey] of [
        ["streets", "upper.action.exploreStreets"],
        ["residences", "upper.action.exploreResidences"],
        ["servants", "upper.action.exploreServants"],
        ["cistern", "upper.action.exploreCistern"]
    ]) {
        if (setup.UpperDistrict.canExploreLane(area))
            setup.UpperDistrict.addButton(district, setup.t(labelKey), () => setup.UpperDistrict.explore(area));
    }

    if (permanentResident || localHotel) {
        const residence = setup.UpperDistrict.renderGroup(
            wrapper,
            permanentResident ? "upper.group.residence" : "upper.group.hotelResidence",
            permanentResident ? "upper.group.residence.description" : "upper.group.hotelResidence.description"
        );
        setup.UpperDistrict.addButton(residence, setup.t(permanentResident ? "upper.home.enter" : "upper.hotel.enterRoom"), () => Engine.play("BastionHome"), { className: "is-highlighted" });
    }

    if (setup.UpperDistrict.canUseHotel()) {
        const hotel = setup.UpperDistrict.renderGroup(wrapper, "upper.group.hotel", "upper.group.hotel.description");
        if (!localHotel) {
            setup.UpperDistrict.addButton(hotel, setup.t("upper.hotel.rent", { rate: setup.UpperDistrict.HOTEL.rate }), setup.UpperDistrict.rentHotelRoom, {
                disabled: Number(setup.Economy.tokens()) < Number(setup.UpperDistrict.HOTEL.rate),
                disabledReason: setup.t("upper135.needTokens")
            });
        } else {
            const note = document.createElement("p");
            note.className = "upper-hotel-current";
            note.textContent = setup.t("upper.hotel.current", { rate: setup.UpperDistrict.HOTEL.rate });
            hotel.appendChild(note);
        }
    }

    const gaming = setup.UpperDistrict.renderGroup(wrapper, "upper.group.gaming", "upper.group.gaming.description");
    setup.UpperDistrict.addButton(gaming, setup.t("upper.gaming.enter", { status: setup.t(setup.UpperDistrict.canStartGamingRound() ? "upper.status.open" : "upper.status.closed") }), setup.UpperDistrict.enterGamingHouse, { disabled: !setup.UpperDistrict.canStartGamingRound(), title: setup.t("upper.gaming.hours") });

    const work = setup.UpperDistrict.renderGroup(wrapper, "upper.group.work", "upper.group.work.description");
    setup.UpperDistrict.addButton(work, setup.t("upper.action.jobs"), setup.UpperDistrict.openSmallJobs);

    setup.Rumours.renderDistrictPanel(wrapper, 13);
};

setup.UpperDistrict.renderPanel = function (container) {
    const state = setup.UpperDistrict.ensure();
    const wrapper = document.createElement("div"); wrapper.className = "district-panel central-square-panel upper-district-panel";
    if (setup.UpperDistrict.hasAccess()) setup.UpperDistrict.renderDistrict(wrapper, state);
    else setup.UpperDistrict.renderGate(wrapper, state);
    container.appendChild(wrapper);
};

setup.UpperDistrict.renderGamingPanel = function (container) {
    const state = setup.UpperDistrict.ensure();
    const wrapper = document.createElement("div"); wrapper.className = "district-panel central-square-panel upper-gaming-panel";
    const summary = document.createElement("section"); summary.className = "central-summary upper-summary";
    setup.UpperDistrict.addInfo(summary, setup.t("upper.gaming.summary.tokens"), String(Number(setup.Economy.tokens()) || 0));
    setup.UpperDistrict.addInfo(summary, setup.t("upper.gaming.summary.status"), setup.t(`upper.gaming.status.${setup.UpperDistrict.gamingStatusKey()}`));
    setup.UpperDistrict.addInfo(summary, setup.t("upper.gaming.summary.results"), setup.t("upper.gaming.results", { wins: state.gaming.wins, losses: state.gaming.losses, pushes: state.gaming.pushes }));
    wrapper.appendChild(summary);
    if (state.gaming.lastResult && !setup.ActionResults.shouldHideInline(state.gaming.lastResult)) {
        const result = document.createElement("div"); result.className = `district-result central-result is-${state.gaming.lastResult.tone || "neutral"}`; result.textContent = setup.t(state.gaming.lastResult.key, state.gaming.lastResult.values || {}); wrapper.appendChild(result); setup.EventLedger.observeResult(state.gaming.lastResult);
    }
    Object.keys(setup.UpperDistrict.GAMES).forEach(gameId => {
        const table = gameId === "ashBones" ? "bones" : gameId === "ledgerCards" ? "cards" : null;
        if (table && setup.GamingManagement && setup.GamingManagement.state().open[table] < 1) return;
        const titleKey = `upper.gaming.game.${gameId}.name`;
        const actions = setup.UpperDistrict.renderGroup(wrapper, titleKey, `upper.gaming.game.${gameId}.description`);
        const feeling = setup.UpperDistrict.gamingFeeling(gameId, Math.min(...setup.UpperDistrict.allowedBets()));
        if (feeling) {
            setup.DistrictUI.addInfoRow(
                actions,
                setup.t("upper.gaming.feeling.label"),
                setup.t(feeling.key),
                { className: `upper-gaming-feeling ${feeling.reliable ? "is-informed" : "is-random"}` }
            );
        }
        const gamingClosed = !setup.UpperDistrict.canStartGamingRound();
        if (gamingClosed || Number(setup.Economy.tokens()) < Math.min(...setup.UpperDistrict.allowedBets())) {
            const warning = document.createElement("p");
            warning.className = "action-disabled-reason";
            warning.textContent = setup.t(gamingClosed ? "upper.gaming.hours" : "upper135.needTokens");
            actions.appendChild(warning);
        }
        // Keep betting controls on their own row, beneath the intuition text.
        // Both tables use this same layout, including on narrow screens.
        const betActions = document.createElement("div");
        betActions.className = "upper-gaming-bets";
        actions.appendChild(betActions);
        setup.UpperDistrict.allowedBets().forEach(bet => setup.UpperDistrict.addButton(betActions, setup.t("upper.gaming.bet", { bet }), () => setup.UpperDistrict.playGame(gameId, bet), { icon: gameId === "ashBones" ? "dice" : "cards", disabled: gamingClosed || Number(setup.Economy.tokens()) < bet,
            disabledReason: setup.t(gamingClosed ? "upper.gaming.hours" : "upper135.needTokens") }));
    });
    const lounge = setup.UpperDistrict.renderGroup(wrapper, "upper.gaming.group.lounge", "upper.gaming.group.lounge.description");
    setup.UpperDistrict.addButton(lounge, setup.t("upper.gaming.action.drink"), setup.UpperDistrict.buyGamingDrink, { disabled: Number(state.gaming.drinkDay) === Number(setup.WorldState.currentDay()) || Number(setup.Economy.tokens()) < 4,
        disabledReason: setup.t(Number(state.gaming.drinkDay) === Number(setup.WorldState.currentDay()) ? "upper135.drinkOnce" : "upper135.needTokens") });
    container.appendChild(wrapper);
};

Macro.add("upperdistrictpanel", { handler() { setup.UpperDistrict.renderPanel(this.output); } });

Macro.add("uppergamingpanel", { handler() { setup.UpperDistrict.renderGamingPanel(this.output); } });
"use strict";
for (const [lang,copy] of Object.entries({
    fr:{"upper135.needTokens":"Vous n’avez pas assez de jetons.","upper135.drinkOnce":"Vous avez déjà consommé une boisson ici aujourd’hui."},
    en:{"upper135.needTokens":"Not enough tokens.","upper135.drinkOnce":"You have already had a drink here today."},
    es:{"upper135.needTokens":"No tienes suficientes fichas.","upper135.drinkOnce":"Ya has tomado una bebida aquí hoy."},
    hu:{"upper135.needTokens":"Nincs elég zsetonod.","upper135.drinkOnce":"Ma már ittál itt egy italt."}
})) Object.assign(setup.translations[lang],copy);
for (const [lang,copy] of Object.entries({
    fr:{
        "upper.gaming.feeling.label":"Votre pressentiment :",
        "upper.gaming.feeling.bad":"ça sent mauvais",
        "upper.gaming.feeling.anotherTime":"vous feriez peut-être mieux de passer votre tour",
        "upper.gaming.feeling.rebound":"vous pouvez vous refaire",
        "upper.gaming.feeling.lucky":"la chance est peut-être de votre côté",
        "upper.gaming.feeling.sure":"cette fois, vous allez gagner, c’est sûr !",
        "upper.gaming.feeling.random.blur":"impossible de deviner ce qui va tomber",
        "upper.gaming.feeling.random.swing":"tout peut basculer d’un instant à l’autre",
        "upper.gaming.feeling.random.coin":"à quoi bon réfléchir ? Il faut tenter",
        "upper.gaming.feeling.random.dust":"rien n’annonce la couleur",
        "upper.gaming.feeling.random.shrug":"ça se jouera sur un souffle"
    },
    en:{
        "upper.gaming.feeling.label":"Your gut feeling:",
        "upper.gaming.feeling.bad":"this is going badly",
        "upper.gaming.feeling.anotherTime":"perhaps you should sit this one out",
        "upper.gaming.feeling.rebound":"you might just turn things around",
        "upper.gaming.feeling.lucky":"luck may be on your side",
        "upper.gaming.feeling.sure":"this time you are going to win, surely!",
        "upper.gaming.feeling.random.blur":"you cannot tell what is coming",
        "upper.gaming.feeling.random.swing":"everything could turn in a heartbeat",
        "upper.gaming.feeling.random.coin":"why think about it? Just take the plunge",
        "upper.gaming.feeling.random.dust":"nothing gives the game away",
        "upper.gaming.feeling.random.shrug":"it may come down to a breath"
    },
    es:{
        "upper.gaming.feeling.label":"Tu corazonada:",
        "upper.gaming.feeling.bad":"esto pinta mal",
        "upper.gaming.feeling.anotherTime":"quizá sea mejor dejar pasar esta ronda",
        "upper.gaming.feeling.rebound":"todavía puedes remontar",
        "upper.gaming.feeling.lucky":"puede que la suerte te acompañe",
        "upper.gaming.feeling.sure":"¡esta vez vas a ganar, seguro!",
        "upper.gaming.feeling.random.blur":"no tienes ni idea de qué saldrá",
        "upper.gaming.feeling.random.swing":"todo puede cambiar en un instante",
        "upper.gaming.feeling.random.coin":"¿para qué pensarlo tanto? Hay que probar",
        "upper.gaming.feeling.random.dust":"nada revela el color de la mano",
        "upper.gaming.feeling.random.shrug":"puede decidirse por un suspiro"
    },
    hu:{
        "upper.gaming.feeling.label":"A megérzésed:",
        "upper.gaming.feeling.bad":"ebből baj lesz",
        "upper.gaming.feeling.anotherTime":"talán jobb lenne kihagyni ezt a kört",
        "upper.gaming.feeling.rebound":"még megfordíthatod a szerencsédet",
        "upper.gaming.feeling.lucky":"talán most melléd áll a szerencse",
        "upper.gaming.feeling.sure":"most biztosan nyerni fogsz!",
        "upper.gaming.feeling.random.blur":"fogalmad sincs, mi fog történni",
        "upper.gaming.feeling.random.swing":"egy pillanat alatt minden megfordulhat",
        "upper.gaming.feeling.random.coin":"minek ennyit töprengeni? Próbáld meg",
        "upper.gaming.feeling.random.dust":"semmi sem árulja el előre",
        "upper.gaming.feeling.random.shrug":"egy leheleten múlhat"
    }
})) Object.assign(setup.translations[lang],copy);

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("UpperDistrict.renderDistrict");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("UpperDistrict.renderGamingPanel");
