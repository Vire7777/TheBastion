"use strict";

/* SOUPIR: The Bastion — Expedition Yard UI. */

setup.ExpeditionYard.openRelicMarket = function () {
    const state = setup.ExpeditionYard.ensure();
    setup.GameModal.open(setup.t("expedition.relic.title"), content => {
        if (setup.ExpeditionYard.isTemporarilyClosed()) {
            const notice = document.createElement("p"); notice.className = "district-action-note";
            notice.textContent = setup.t("expedition.closed.consultOnly"); content.appendChild(notice);
        }
        if (!Object.values(state.relicMarket.stock || {}).some(entry=>Number(entry.quantity)>0)) {
            const none = document.createElement("p"); none.textContent = setup.t("expedition.relic.noneThisTime"); content.appendChild(none); return;
        }
        const intro = document.createElement("p"); intro.textContent = setup.t("expedition.relic.introduction");
        if (state.relicMarket.lastArrival108) {
            const origin = document.createElement("p");
            origin.textContent = setup.t("art108.relic.arrival");
            content.appendChild(origin);
        }
        const wallet = document.createElement("p"); wallet.className = "expedition-wallet"; wallet.textContent = setup.t("expedition.relic.wallet", { money: Number(setup.Economy.tokens()) || 0 });
        const list = document.createElement("div"); list.className = "expedition-relic-list";
        Object.entries(state.relicMarket.stock).forEach(([id, listing]) => {
            if (Number(listing.quantity) < 1) return;
            const lots = Array.isArray(listing.lots) && listing.lots.length
                ? listing.lots : [{price:listing.price, artistic:false}];
            lots.forEach((lot, index) => {
                const priceValue = Math.max(0, Number(lot.price) || 0);
                const artistic = Boolean(lot.artistic && setup.ExpeditionArt?.canRecognize?.());
                const card = document.createElement("article"); card.className = "expedition-relic-card";
                const heading = document.createElement("h3");
                heading.textContent = setup.t(`item.${id}`) + (artistic ? ` ${setup.ExpeditionArt.insightIcon()}` : "");
                if (artistic) heading.title = setup.t("art123.insight.tooltip");
                const description = document.createElement("p");
                description.textContent = setup.t(`expedition.relic.${id}.description`);
                const price = document.createElement("p"); price.className = "expedition-relic-price";
                price.textContent = setup.t("expedition.relic.price", {price:priceValue});
                if (artistic) {
                    const hint = document.createElement("p"); hint.className = "art108-insight";
                    hint.textContent = setup.t("art108.relic.insight"); card.appendChild(hint);
                }
                const button = setup.DistrictUI.addButton(card, setup.t("expedition.relic.buy"),
                    () => setup.ExpeditionYard.buyRelic(id, index), {
                    disabled: setup.ExpeditionYard.isTemporarilyClosed() || (Number(setup.Economy.tokens()) || 0) < priceValue ||
                        !(artistic ? setup.ExpeditionArt.canKeepFind() : setup.Inventory.canAdd(1))
                });
                card.prepend(heading, description, price); list.appendChild(card);
            });
        });
        const owned = Object.keys(setup.ExpeditionYard.RELICS).filter(id => setup.Economy.inventory().includes(id));
        if (owned.length) { const title = document.createElement("h3"); title.textContent = setup.t("expedition.relic.sellTitle"); const actions = document.createElement("div"); actions.className = "central-inline-actions"; owned.forEach(id => { const value = Math.max(1, Math.floor(setup.ExpeditionYard.RELICS[id].price * 0.35)); setup.DistrictUI.addButton(actions, setup.t("expedition.relic.sell", { item: setup.t(`item.${id}`), price: value }), () => setup.ExpeditionYard.sellRelic(id), { disabled: setup.ExpeditionYard.isTemporarilyClosed() }); }); list.append(title, actions); }
        content.append(intro, wallet, list);
    }, "expedition-relic-modal");
};

setup.ExpeditionYard.renderGroup = function (parent, titleKey, descriptionKey) { return setup.DistrictUI.renderGroup(parent, titleKey, descriptionKey); };
setup.ExpeditionYard.addButton = function (parent, label, handler, options) { return setup.DistrictUI.addButton(parent, label, handler, options); };
setup.ExpeditionYard.renderResult = function (parent, state) { const result = state.lastResult; if (!result || !result.key || setup.ActionResults.shouldHideInline(result)) return; const block = document.createElement("div"); block.className = `district-result central-result expedition-result tone-${result.tone || "neutral"}`; block.textContent = setup.t(result.key, result.values || {}); parent.appendChild(block); setup.EventLedger.observeResult(result); };
setup.ExpeditionYard.skillListText = function (definition) { return (definition.skills || []).slice(0, 5).map(id => setup.t(`skill.${id}.name`, {}, id)).join(", "); };
setup.ExpeditionYard.entryName = function (entry) { return setup.t(`expedition.manifest.${entry.manifestId}.name`); };

setup.ExpeditionYard.createManifestCard = function (entry, options) {
    const opts = options || {}, card = document.createElement("article"); card.className = `expedition-manifest-card expedition-departure-row risk-${entry.definition.risk}`;
    const heading = document.createElement("h3"); heading.textContent = setup.ExpeditionYard.entryName(entry);
    const meta = document.createElement("p"); meta.className = "expedition-manifest-meta"; meta.textContent = setup.t("expedition.manifest.metaLive", { date: setup.ExpeditionYard.formatDate(entry.day), time: setup.ExpeditionYard.formatTime(entry.minute), risk: setup.t(`expedition.risk.${entry.definition.risk}`), status: setup.ExpeditionYard.manifestStatus(entry) });
    const details = document.createElement("p"); details.className = "expedition-manifest-details"; details.textContent = setup.t("expedition.manifest.details", { crew: setup.ExpeditionYard.crewCount(entry), max: entry.maxCrew, duration: setup.ExpeditionYard.estimatedDurationText(entry), leader: setup.ExpeditionYard.personName(setup.ExpeditionYard.leader(entry)) });
    const skills = document.createElement("p"); skills.className = "expedition-manifest-skills"; skills.textContent = setup.t("expedition.manifest.skills", { skills: setup.ExpeditionYard.skillListText(entry.definition) });
    const description = document.createElement("p"); description.textContent = setup.t(`expedition.manifest.${entry.manifestId}.description`);
    card.append(heading, meta, details, skills, description);
    if(setup.ExpeditionYard.Field364?.balance365&&entry.status==="scheduled"){
        const terms=document.createElement("p");terms.className="expedition-manifest-details";
        const lang=setup.ExpeditionLab.locale(),label={fr:"Solde contractuelle (objectif atteint)",en:"Contract pay (objective reached)",es:"Paga contractual (objetivo cumplido)",hu:"Szerződéses fizetség (teljesített cél)"}[lang];
        terms.textContent=`${label} : ${setup.ExpeditionYard.Field364.balance365.contract(entry)}`;card.append(terms);
    }
    if (entry.definition.specialCondition) {
        const condition = document.createElement("p"); condition.className = "expedition-manifest-condition"; condition.textContent = setup.t(`expedition.manifest.condition.${entry.definition.specialCondition}`); card.appendChild(condition);
    }
    if (entry.manifestId === "burnerTribute") {
        const cargo = setup.ExpeditionYard.tributeCargoForEntry(entry);
        const humanCargo = document.createElement("p"); humanCargo.className = "expedition-manifest-condition";
        humanCargo.textContent = setup.t("expedition.manifest.burnerTribute.humanCargo", cargo || {});
        card.appendChild(humanCargo);
    }
    if (opts.joinable) {
        const closed = setup.ExpeditionYard.isTemporarilyClosed();
        const actions = document.createElement("div"); actions.className = "expedition-departure-actions";
        if (entry.playerEnrolled) {
            const note = document.createElement("p"); note.className = "expedition-enrolled-note"; note.textContent = setup.t("expedition.enroll.enrolledNote"); actions.appendChild(note);
            if (setup.ExpeditionYard.playerReadyFor(entry)) setup.ExpeditionYard.addButton(actions, setup.t("expedition.departure.leave"), () => setup.ExpeditionYard.beginPlayerExpedition(entry.id), { dangerous: true, disabled: closed, disabledReason: closed ? setup.t("expedition.closed.blocked") : "" });
        } else {
            const coolingDown = Number(entry.enrollmentRetryAfter)>setup.ExpeditionYard.currentAbsoluteMinute();
            setup.DistrictUI.addButton(actions, setup.t("expedition.manifest.join"), () => {
                setup.ExpeditionYard.enrollPlayer(entry.id);
                setup.ExpeditionYard.openDepartureBoard();
            }, { disabled: closed || coolingDown || setup.ExpeditionYard.remainingSeats(entry) <= 0,
                disabledReason: closed ? setup.t("expedition.closed.blocked")
                    : coolingDown ? setup.t("expedition.enroll.retryLater") : setup.ExpeditionYard.remainingSeats(entry) <= 0 ? setup.t("expedition.enroll.full") : "" });
        }
        card.appendChild(actions);
    }
    return card;
};

setup.ExpeditionYard.openDepartureBoard = function () {
    setup.ExpeditionYard.syncWorld();
    setup.GameModal.open(setup.t("expedition.manifest.boardTitle"), content => {
        const intro = document.createElement("p"); intro.textContent = setup.t("expedition.manifest.boardIntro"); content.appendChild(intro);
        if (setup.ExpeditionYard.isTemporarilyClosed()) {
            const notice = document.createElement("p"); notice.className = "district-action-note";
            notice.textContent = setup.t("expedition.closed.consultOnly"); content.appendChild(notice);
        }
        const list = document.createElement("div"); list.className = "expedition-departure-list"; const entries = setup.ExpeditionYard.futureExpeditions();
        if (!entries.length) { const empty = document.createElement("p"); empty.textContent = setup.t("expedition.manifest.none"); list.appendChild(empty); }
        entries.forEach(entry => list.appendChild(setup.ExpeditionYard.createManifestCard(entry, { joinable: true }))); content.appendChild(list);
    }, "expedition-departure-modal");
};
setup.ExpeditionYard.openActiveExpeditions = function () {
    setup.ExpeditionYard.syncWorld(); setup.GameModal.open(setup.t("expedition.active.title"), content => {
        const intro = document.createElement("p"); intro.textContent = setup.t("expedition.active.intro"); content.appendChild(intro); const list = document.createElement("div"); list.className = "expedition-departure-list"; const entries = setup.ExpeditionYard.activeExpeditions();
        if (!entries.length) { const empty = document.createElement("p"); empty.textContent = setup.t("expedition.active.none"); list.appendChild(empty); }
        entries.forEach(entry => { const card = setup.ExpeditionYard.createManifestCard(entry); const eta = document.createElement("p"); eta.textContent = setup.t("expedition.active.eta", { duration: setup.ExpeditionYard.formatDuration(Math.max(0, Number(entry.returnAbsolute) - setup.ExpeditionYard.entryDepartureAbsolute(entry))) }); card.appendChild(eta); list.appendChild(card); }); content.appendChild(list);
    }, "expedition-active-modal");
};
setup.ExpeditionYard.rewardText = function (reward) {
    if (!reward) return ""; if (reward.kind === "supply") return setup.t("expedition.reward.supply", { amount: reward.amount, resource: setup.t(`resource.${reward.resource}`, {}, reward.resource) }); return setup.t("expedition.reward.item", { item: setup.Inventory.itemName ? setup.Inventory.itemName(reward.itemId) : setup.t(`item.${reward.itemId}`) });
};
setup.ExpeditionYard.translateLegacyTokens = function (text) {
    return String(text || "").replace(/\[([A-Za-z0-9._-]+)\]/g, (match, key) => setup.t(key, {}, match));
};
setup.ExpeditionYard.consequenceText = function (consequence) {
    if (!consequence) return "";
    if (consequence.type === "injury") {
        if (consequence.injuryType && consequence.bodyPart && Number.isFinite(Number(consequence.severity)) && setup.Survival && typeof setup.Survival.injuryResultText === "function") {
            return setup.Survival.injuryResultText({ type: consequence.injuryType, bodyPart: consequence.bodyPart, severity: Number(consequence.severity) });
        }
        return consequence.label ? setup.ExpeditionYard.translateLegacyTokens(consequence.label) : setup.t("expedition.consequence.injury");
    }
    if (consequence.type === "lostItem") return setup.t("expedition.consequence.lostItem", { item: setup.t(`item.${consequence.itemId}`) });
    if (consequence.type === "illness") return setup.t("expedition.consequence.illness");
    if (["crewDeath", "crewMissing", "crewInjury"].includes(consequence.type)) {
        const person = setup.NPCState.personById(consequence.personId);
        return setup.t(`expedition.consequence.${consequence.type}`, {
            name: person ? setup.World.personName(person) : setup.t("ui.unknown")
        });
    }
    return setup.t("expedition.consequence.generic");
};
setup.ExpeditionYard.openReturnReports = function () {
    setup.ExpeditionYard.syncWorld();
    setup.GameModal.open(setup.t("expedition.reports.title"), content => {
        const intro = document.createElement("p"); intro.textContent = setup.t("expedition.reports.intro"); content.appendChild(intro);
        const list = document.createElement("div"); list.className = "expedition-report-list";
        const reports = setup.ExpeditionYard.reports();
        if (!reports.length) { const empty = document.createElement("p"); empty.textContent = setup.t("expedition.reports.none"); list.appendChild(empty); }
        reports.forEach(report => {
            const card = document.createElement("article"); card.className = `expedition-report-card outcome-${report.outcome}`;
            const h = document.createElement("h3"); h.textContent = setup.t(`expedition.manifest.${report.manifestId}.name`);
            const meta = document.createElement("p"); meta.textContent = setup.t("expedition.report.meta", { date: setup.ExpeditionYard.formatAbsoluteDateTime(report.returnAbsolute), outcome: setup.t(`expedition.outcome.${report.outcome}`), duration: setup.ExpeditionYard.formatDuration(report.actualDurationMinutes) });
            const summary = document.createElement("p"); summary.textContent = report.field364?.balance366&&setup.ExpeditionYard.Field364?.summary366 ? setup.ExpeditionYard.Field364.summary366(report.field364) : setup.t(report.cargoKey || "expedition.report.generic");
            card.append(h, meta, summary);
            if (report.art108Cargo) { const cargo = document.createElement("p");
                cargo.className = "expedition-report-cargo";
                cargo.textContent = setup.t("art108.report.cargo", report.art108Cargo);
                card.appendChild(cargo); }
            if (setup.WorldDiscoveries?.reportText) {
                const text = setup.WorldDiscoveries.reportText(report);
                if (text) { const find = document.createElement("p");
                    find.className = "expedition-report-discovery"; find.textContent = text;
                    card.appendChild(find); }
            }
            (report.incidentIds || []).forEach(incidentId => { const incident = document.createElement("p"); incident.className = "expedition-report-incident"; incident.textContent = setup.t(`expedition.incident.${incidentId}.report`); card.appendChild(incident); });
            if (report.dilemmaId) { const dilemma = document.createElement("p"); dilemma.className = "expedition-report-incident"; dilemma.textContent = setup.t(`expedition.dilemma.${report.dilemmaId}.report`); card.appendChild(dilemma); }
            if (report.playerParticipated) {
                const personal = document.createElement("p"); personal.textContent = setup.t("expedition.report.player", { salary: report.salary }); card.appendChild(personal);
                (report.rewards || []).forEach(reward => { const row = document.createElement("p"); row.textContent = setup.ExpeditionYard.rewardText(reward); card.appendChild(row); });
            }
            (report.consequences || []).forEach(consequence => {
                const row = document.createElement("p");
                row.textContent = setup.ExpeditionYard.consequenceText(consequence);
                card.appendChild(row);
            });
            if(report.field364 && setup.ExpeditionYard.Field364) setup.ExpeditionYard.Field364.renderArchive(card,report.field364);
            list.appendChild(card);
        });
        content.appendChild(list);
        // Only a report actually rendered in the open modal becomes player knowledge.
        if (setup.WorldDiscoveries?.onReportsDisplayed)
            setup.WorldDiscoveries.onReportsDisplayed(reports);
    }, "expedition-reports-modal");
};

setup.ExpeditionYard.openExpeditionRun = function () {
    const state = setup.ExpeditionYard.ensure(), run = state.activeRun, entry = run ? setup.ExpeditionYard.entryById(run.entryId, state) : null; if (!run) return;
    if(setup.ExpeditionYard.Field364?.hasCheckpoint(run)) return setup.ExpeditionYard.Field364.open(run,entry);
    if(!entry)return;
    setup.GameModal.open(setup.t("expedition.run.title", { name: setup.ExpeditionYard.entryName(entry) }), content => {
        const intro = document.createElement("p"); intro.className = "expedition-run-intro"; intro.textContent = setup.t("expedition.run.intro", { crew: setup.ExpeditionYard.crewCount(entry), duration: setup.ExpeditionYard.estimatedDurationText(entry) }); content.appendChild(intro);
        if (run.feedbackKey) { const feedback = document.createElement("p"); feedback.className = `expedition-run-feedback tone-${run.feedbackTone || "neutral"}`; feedback.textContent = setup.t(run.feedbackKey); content.appendChild(feedback); }
        if (!run.reportPrepared) {
            const definition = setup.ExpeditionYard.entryDefinition(entry) || {};
            const category = definition.category || "convoy";
            const scenes = setup.ExpeditionYard.runScenesForEntry(entry, run), scene = scenes[run.stage]; if (!scene) return;
            if (setup.SceneAudio && typeof setup.SceneAudio.setEventWeather === "function") {
                setup.SceneAudio.setEventWeather(scene.type === "incident" && scene.incidentId === "ashStorm" ? "ash" : null);
            }
            const narrative = document.createElement("p"); narrative.className = "expedition-run-narrative";
            if (scene.type === "incident") narrative.textContent = setup.t(`expedition.incident.${scene.incidentId}.scene`);
            else if (scene.type === "dilemma") { const cargo = setup.ExpeditionYard.tributeCargoForEntry(entry) || {}; narrative.textContent = setup.t(`expedition.dilemma.${scene.dilemmaId}.scene`, cargo); }
            else narrative.textContent = setup.t(`expedition.scene.${category}.${scene.id}`);
            content.appendChild(narrative);
            const list = document.createElement("div"); list.className = "expedition-choice-list";
            scene.choices.forEach(choice => {
                const button = document.createElement("button"); button.type = "button"; button.className = "central-action expedition-choice";
                const skills = Object.keys(choice.skills || {}).slice(0, 3).map(id => setup.t(`skill.${id}.name`, {}, id)).join(", ");
                if (scene.type === "incident") button.textContent = setup.t(`expedition.incident.${scene.incidentId}.choice.${choice.id}`, { skills });
                else if (scene.type === "dilemma") button.textContent = setup.t(`expedition.dilemma.${scene.dilemmaId}.choice.${choice.id}`, { skills });
                else button.textContent = setup.t(`expedition.choice.${category}.${choice.id}`, { skills });
                const displayedStage = Number(run.stage);
                button.addEventListener("click", () => {
                    // A rapid second click on the old choice must never resolve
                    // the next expedition stage while its modal is redrawing.
                    const currentRun = setup.ExpeditionYard.ensure().activeRun;
                    if (button.disabled || !currentRun || currentRun !== run
                        || Number(currentRun.stage) !== displayedStage) return;
                    button.disabled = true;
                    setup.ExpeditionYard.resolvePlayerChoice(choice.id);
                });
                list.appendChild(button);
            });
            content.appendChild(list); return;
        }
        const title = document.createElement("h3"); title.textContent = setup.t("expedition.run.reportTitle"); const outcome = document.createElement("p"); outcome.textContent = setup.t("expedition.run.reportOutcome", { outcome: setup.t(`expedition.outcome.${run.outcome}`), duration: setup.ExpeditionYard.formatDuration(run.actualDurationMinutes) }); const pay = document.createElement("p"); pay.textContent = setup.t("expedition.run.reportPay", { salary: run.salary }); content.append(title, outcome, pay);
        (run.rewards || []).forEach(reward => { const p = document.createElement("p"); p.textContent = setup.ExpeditionYard.rewardText(reward); content.appendChild(p); }); (run.consequences || []).forEach(consequence => { const p = document.createElement("p"); p.textContent = setup.ExpeditionYard.consequenceText(consequence); content.appendChild(p); });
        const close = document.createElement("button"); close.type = "button"; close.className = "central-action expedition-return-button"; close.textContent = setup.t("expedition.run.return"); close.addEventListener("click", setup.ExpeditionYard.completePlayerExpedition); content.appendChild(close);
    }, "expedition-run-modal", null, { locked: true });
};

setup.ExpeditionYard.renderDepartureBoard = function (parent) {
    const group = setup.ExpeditionYard.renderGroup(parent, "expedition.group.manifests", "expedition.group.manifests.description");
    setup.ExpeditionYard.addButton(group.actions, setup.t("expedition.manifest.openBoard"), setup.ExpeditionYard.openDepartureBoard, { highlight: true });
    setup.ExpeditionYard.addButton(group.actions, setup.t("expedition.active.open"), setup.ExpeditionYard.openActiveExpeditions);
    setup.ExpeditionYard.addButton(group.actions, setup.t("expedition.reports.open"), setup.ExpeditionYard.openReturnReports);
    const running=setup.ExpeditionYard.ensure({skipRelics:true}).activeRun; if(running)setup.ExpeditionYard.addButton(group.actions, setup.ExpeditionYard.Field364?.label("resume") || setup.t("expedition.departure.leave"), ()=>setup.ExpeditionYard.openExpeditionRun());
    const ready = setup.ExpeditionYard.readyPlayerExpedition(); if (ready) setup.ExpeditionYard.addButton(group.actions, setup.t("expedition.departure.leave"), () => setup.ExpeditionYard.beginPlayerExpedition(ready.id), { dangerous: true, disabled: setup.ExpeditionYard.isTemporarilyClosed() });
};

setup.ExpeditionYard.formatBurnerPayload = function (payload, prefix) {
    const source = payload || {};
    const keys = prefix === "gift"
        ? ["food", "rondes", "water", "medicine", "fuel", "tools", "materials"]
        : setup.ExpeditionYard.burnerDemandKeys;
    const singular = {
        fr: { adolescents: "1 adolescent", children: "1 enfant", youngWomen: "1 jeune femme majeure", youngMen: "1 jeune homme majeur",
            adultWorkers: "1 travailleur adulte", olderAdults: "1 adulte âgé" },
        en: { adolescents: "1 adolescent", children: "1 child", youngWomen: "1 young adult woman", youngMen: "1 young adult man",
            adultWorkers: "1 adult worker", olderAdults: "1 older adult" },
        es: { adolescents: "1 adolescente", children: "1 niño", youngWomen: "1 mujer joven adulta", youngMen: "1 hombre joven adulto",
            adultWorkers: "1 trabajador adulto", olderAdults: "1 adulto mayor" }
    };
    const language = setup.getLanguage();
    return keys.filter(key => Number(source[key]) > 0).map(key => {
        const count = Number(source[key]);
        return prefix === "demand" && count === 1 && singular[language] && singular[language][key]
            ? singular[language][key]
            : setup.t(`expedition.burner.${prefix}.${key}`, { count });
    }).join(" · ");
};
setup.ExpeditionYard.formatBurnerDemand = function (demand) { return setup.ExpeditionYard.formatBurnerPayload(demand, "demand"); };
setup.ExpeditionYard.formatBurnerGift = function (gift) { return setup.ExpeditionYard.formatBurnerPayload(gift, "gift"); };
setup.ExpeditionYard.renderBurnerWorldNotice = function (group) {
    if (!group || !group.section) return;
    const tribute = setup.ExpeditionYard.currentBurnerTribute();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (tribute && tribute.announced) {
        const notice = document.createElement("div");
        notice.className = `expedition-tribute-notice ${tribute.revision && tribute.revision.direction === "increase" ? "is-revised" : ""}`;
        const lead = document.createElement("p");
        lead.className = "expedition-levy-countdown";
        const days = Math.max(0, Number(tribute.dueDay) - day);
        lead.textContent = tribute.completed ? setup.t("expedition.tribute.collectedToday")
            : setup.t("expedition.tribute.announced", { days });
        const demand = document.createElement("p");
        demand.className = "expedition-tribute-demand";
        demand.textContent = setup.t("expedition.tribute.demandLine", { demand: setup.ExpeditionYard.formatBurnerDemand(tribute.demand) });
        notice.append(lead, demand);
        // No nomination is shown merely because the engine preselected it.
        // The player must deliberately read the posted List of Names.
        const burner = setup.BurnerPopulation;
        if (burner) {
            const state = burner.state(), planned = state.plans[String(tribute.dueDay)];
            if (planned && state.readDays[String(tribute.dueDay)]) {
                // Keep the demand and its countdown visible. The already-read
                // public names and individual appeals belong in one scrollable list.
                const names = planned.ids.map(id => setup.NPCState.personById(id)).filter(Boolean);
                names.forEach(person => setup.NPC.revealPublicName(person));
                setup.ExpeditionYard.addButton(group.actions,
                    setup.t("expedition.tribute.viewList376", { count: names.length }), () => {
                        const live = burner.state(), plan = live.plans[String(tribute.dueDay)];
                        if (!plan || !live.readDays[String(tribute.dueDay)]) return;
                        setup.GameModal.open(setup.t("burner200.list"), content => {
                            const list = document.createElement("div");
                            list.className = "public-list-376";
                            for (const id of plan.ids) {
                                const person = setup.NPCState.personById(id);
                                if (!person) continue;
                                const row = document.createElement("article");
                                row.className = "public-list-row-376";
                                const line = document.createElement("p");
                                line.textContent = setup.t("burner200.name", { name: `${person.firstName} ${person.lastName}`, age: person.age });
                                row.appendChild(line);
                                setup.NPC.revealPublicName(person);
                                if (!plan.delivered && !live.appeals[`${plan.dueDay}:${id}`]) {
                                    setup.ExpeditionYard.addButton(row,
                                        setup.t("burner200.appeal", { name: `${person.firstName} ${person.lastName}` }), () => {
                                            const result = burner.petition(id);
                                            setup.ExpeditionYard.setResult(`burner200.${result}`, {}, result === "accepted" ? "good" : "bad");
                                            setup.Navigation.refresh("BastionExpeditionYard");
                                        }, { dangerous: true, disabled: setup.ExpeditionYard.isTemporarilyClosed() });
                                }
                                list.appendChild(row);
                            }
                            if (!list.children.length) {
                                const empty = document.createElement("p");
                                empty.className = "modal-empty";
                                empty.textContent = setup.t("burner200.closed");
                                list.appendChild(empty);
                            }
                            content.appendChild(list);
                        }, "public-list-modal-376 burner-list-modal-376");
                    }, { icon: "clipboard", className: "burner-list-open-376" });
            } else if (planned) {
                setup.ExpeditionYard.addButton(group.actions,setup.t("burner200.read"),()=>{
                    burner.readList();
                    setup.GameTime.advance(15);
                    setup.Navigation.refresh("BastionExpeditionYard");
                },{highlight:true});
            }
        }
        if (tribute.revision) {
            const revision = document.createElement("p");
            revision.className = `expedition-tribute-revision is-${tribute.revision.direction}`;
            revision.textContent = setup.t(`expedition.tribute.revision.${tribute.revision.direction}`);
            notice.appendChild(revision);
        }
        group.section.insertBefore(notice, group.actions);
    }
    const distribution = setup.ExpeditionYard.recentBurnerDistribution(2);
    if (distribution) {
        const gift = document.createElement("p");
        gift.className = "expedition-burner-distribution";
        gift.textContent = setup.t(distribution.kind === "tributeGift" ? "expedition.tribute.giftRecent" : "expedition.tribute.distributionRecent", {
            gift: setup.ExpeditionYard.formatBurnerGift(distribution.gift),
            days: Math.max(0, day - Number(distribution.day))
        });
        group.section.insertBefore(gift, group.actions);
    }
};

setup.ExpeditionYard.renderPanel = function (container) {
    const state = setup.ExpeditionYard.ensure(); setup.ExpeditionYard.syncWorld(state);
    const temporarilyClosed = setup.ExpeditionYard.isTemporarilyClosed();
    const wrapper = document.createElement("div"); wrapper.className = `district-panel central-square-panel expedition-yard-panel phase-${setup.ExpeditionYard.phase()}`;
    const summary = document.createElement("section");
    summary.className = "central-summary expedition-summary";
    setup.DistrictUI.addInfoRow(summary, setup.t("expedition.summary.phase"),
        setup.t(temporarilyClosed ? "expedition.phase.closedForInvestigation" : `expedition.phase.${setup.ExpeditionYard.phase()}`));
    setup.DistrictUI.addInfoRow(summary, setup.t("expedition.summary.people"), String(setup.ExpeditionYard.presentPeople().length));
    setup.DistrictUI.addInfoRow(summary, setup.t("expedition.summary.levy"), setup.ExpeditionYard.levyDay()
        ? setup.t("expedition.levy.today")
        : setup.t("expedition.levy.inDays", { days: setup.ExpeditionYard.daysUntilLevy() }));
    setup.DistrictUI.addInfoRow(summary, setup.t("expedition.summary.money"), String(Number(setup.Economy.tokens()) || 0));
    wrapper.appendChild(summary);
    setup.ExpeditionYard.renderResult(wrapper, state);
    setup.Sabotage.appendDistrictWarnings(wrapper, 2);
    if (temporarilyClosed) {
        const notice = document.createElement("p");
        notice.className = "district-result central-result result-bad";
        notice.textContent = setup.t("serial.expedition.closed");
        wrapper.appendChild(notice);
        const explanation = document.createElement("p");
        explanation.className = "district-action-note";
        explanation.textContent = setup.t("expedition.closed.consultOnly");
        wrapper.appendChild(explanation);
        // Keep the schedule, reports, Burner postings and section descriptions
        // visible even though the crime scene cannot host physical activities.
    }
    setup.ExpeditionYard.renderDepartureBoard(wrapper);
    const trade = setup.ExpeditionYard.renderGroup(wrapper, "expedition.group.trade", "expedition.group.trade.description"); setup.ExpeditionYard.addButton(trade.actions, setup.t("expedition.action.relicMarket"), setup.ExpeditionYard.openRelicMarket); setup.ExpeditionYard.addButton(trade.actions, setup.t("expedition.action.materials"), () => setup.Housing.openMaterialShop("expedition"), { disabled: temporarilyClosed || !(setup.Housing && setup.Housing.ensure().assigned), title: temporarilyClosed ? setup.t("expedition.closed.blocked") : setup.t("expedition.action.materials.requirement") });
    if (setup.ArtCareer) setup.ArtCareer.renderYardAction(trade.actions);
    if (setup.ArtSites) setup.ArtSites.renderScavenge(wrapper, "yard");
    const work = setup.ExpeditionYard.renderGroup(wrapper, "expedition.group.work", "expedition.group.work.description"), casualIds = Object.keys(setup.ExpeditionYard.JOBS);
    if (!setup.ExpeditionYard.isOpen()) { const message = document.createElement("p"); message.className = "modal-empty"; message.textContent = setup.t("expedition.work.closed"); work.section.insertBefore(message, work.actions); }
    else { const offered = setup.CasualWork.offerIds(2, casualIds), status = setup.CasualWork.statusKey(2, casualIds); if (status) { const message = document.createElement("p"); message.className = "modal-empty"; message.textContent = setup.t(status); work.section.insertBefore(message, work.actions); } else offered.forEach(id => { const job = setup.ExpeditionYard.JOBS[id], canStart = setup.ExpeditionYard.canStartJob(job); setup.ExpeditionYard.addButton(work.actions, setup.t(`expedition.job.${id}`, { minutes: job.minutes, pay: job.pay }), () => setup.ExpeditionYard.doJob(id), { disabled: !setup.CasualWork.canAccept(2, id, casualIds) || !canStart, title: canStart ? "" : setup.t("expedition.work.tooLate") }); }); }
    const days = setup.ExpeditionYard.daysUntilLevy(), levyPresent = setup.ExpeditionYard.levyPresent(), levyGroup = setup.ExpeditionYard.renderGroup(wrapper, "expedition.group.levy", levyPresent ? "expedition.group.levy.today.description" : "expedition.group.levy.description");
    setup.ExpeditionYard.renderBurnerWorldNotice(levyGroup);
    if (levyPresent) { setup.ExpeditionYard.addButton(levyGroup.actions, setup.t("expedition.action.inspectLevy"), setup.ExpeditionYard.inspectLevy, { dangerous: true, disabled: temporarilyClosed }); setup.ExpeditionYard.addButton(levyGroup.actions, setup.t("expedition.action.giveWater"), setup.ExpeditionYard.giveWater, { disabled: temporarilyClosed || (Number(setup.Economy.supply("waterFlasks")) || 0) < 1 || Number(state.levy.waterGivenDay) === Number(setup.WorldState.currentDay()), dangerous: true }); setup.ExpeditionYard.addButton(levyGroup.actions, setup.t("expedition.action.questionClerk"), setup.ExpeditionYard.questionLevyClerk, { disabled: temporarilyClosed || Number(state.levy.questionedDay) === Number(setup.WorldState.currentDay()), dangerous: true }); }
    else if (!setup.ExpeditionYard.currentBurnerTribute().announced) { const note = document.createElement("p"); note.className = "expedition-levy-countdown"; note.textContent = setup.ExpeditionYard.levyDay() ? setup.t("expedition.levy.departed") : setup.t("expedition.levy.countdown", { days }); levyGroup.section.insertBefore(note, levyGroup.actions); }
    setup.Rumours.renderDistrictPanel(wrapper, 2);
    container.appendChild(wrapper); if (setup.Inventory && typeof setup.Inventory.renderPickupPanel === "function") setup.Inventory.renderPickupPanel(container, "expedition", { refresh: () => setup.Navigation.refresh("BastionExpeditionYard") });
};

Macro.add("expeditionyardpanel", { handler() { setup.ExpeditionYard.renderPanel(this.output); } });
