"use strict";

/*
 * SOUPIR: The Bastion — Housing expansion interface.
 * Housing panels, storage and home-management modals.
 */

setup.Housing.addButton = function (container, label, handler, options) {
    return setup.DistrictUI.addButton(container, label, handler, options);
};

setup.Housing.renderResult = function (container, housing) {
    return setup.DistrictUI.renderResult(container, housing);
};

setup.Housing.renderInfo = function (container, label, value) {
    return setup.DistrictUI.addInfoRow(container, label, value);
};

setup.Housing.renderMaterialList = function (requirements) {
    return Object.entries(requirements || {}).map(([id, count]) => {
        const owned = setup.Housing.materialCount(id);
        return setup.t("housing.project.materialLine", { material: setup.Housing.materialName(id), count, owned });
    }).join(" · ");
};

setup.Housing.requestProjectWork = function (id, hours) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    const project = housing.projects[id];
    const definition = setup.Housing.projectDefinition(id);
    const sessionHours = Number(hours);
    if (!project || !definition || project.status !== "active" || !setup.Housing.WORK_SESSIONS.includes(sessionHours)) return false;
    const activitySettings = setup.Housing.projectActivitySettings(project);
    const run = () => {
        const result = setup.Housing.workProject(id, sessionHours, true);
        setup.Housing.openPanel();
        return result;
    };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(sessionHours * 60, activitySettings, run)) return true;
    run();
    return true;
};

setup.Housing.requestMaintenance = function (track, hours) {
    if (!setup.Housing.isAtHome()) return false;
    const sessionHours = Number(hours);
    if (!setup.Housing.TRACKS[track] || ![2, 5].includes(sessionHours)) return false;
    const activitySettings = setup.Housing.maintenanceActivitySettings(track);
    const run = () => {
        const result = setup.Housing.maintain(track, sessionHours, true);
        setup.Housing.openPanel();
        return result;
    };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(sessionHours * 60, activitySettings, run)) return true;
    run();
    return true;
};

setup.Housing.openProject = function (id, options) {
    const housing = setup.Housing.ensure();
    const readOnly = Boolean(options && options.readOnly) || !setup.Housing.isAtHome();
    const definition = setup.Housing.projectDefinition(id);
    const instance = housing.projects[id];
    if (!definition) return;
    setup.GameModal.open(setup.t(`housing.project.${id.replace(":", ".")}`), content => {
        const details = document.createElement("dl");
        details.className = "record-modal-details";
        const add = (label, value) => {
            const dt = document.createElement("dt"); dt.textContent = label;
            const dd = document.createElement("dd"); dd.textContent = value;
            details.append(dt, dd);
        };
        add(setup.t("housing.project.time"), setup.t("housing.project.hours", { hours: definition.hours }));
        add(setup.t("housing.project.progress"), setup.t("housing.project.progressValue", { progress: Math.floor(instance ? instance.progress : 0), total: definition.hours }));
        add(setup.t("housing.project.materials"), setup.Housing.renderMaterialList(definition.materials));
        const prerequisites = Object.entries(definition.requires || {}).map(([track, level]) => setup.t("housing.project.prerequisiteLine", { track: setup.Housing.trackName(track), level: setup.t(`housing.level.${level}`) }));
        add(setup.t("housing.project.prerequisites"), prerequisites.length ? prerequisites.join(" · ") : setup.t("housing.project.none"));
        add(setup.t("housing.project.skills"), setup.Housing.TRACKS[id.split(":")[0]].skills.map(skill => setup.t(`skill.${skill}.name`, {}, skill)).join(", "));
        const actions = document.createElement("div");
        actions.className = "central-action-list housing-project-actions";
        if (readOnly) {
            content.appendChild(details);
            return;
        }
        if (!instance) {
            setup.Housing.addButton(actions, setup.t("housing.project.start"), () => {
                setup.Housing.startProject(id);
                setup.GameModal.close({ silent: true });
                setup.Housing.openPanel();
            }, { disabled: !setup.Housing.hasMaterials(definition.materials) || !setup.Housing.projectRequirementsMet(definition), className: "is-highlighted" });
        } else if (instance.status === "active") {
            setup.Housing.WORK_SESSIONS.forEach(hours => {
                setup.Housing.addButton(actions, setup.t("housing.project.work", { hours }), () => {
                    setup.Housing.requestProjectWork(id, hours);
                });
            });
            if (housing.type === "shared" && !instance.helperId) {
                setup.Housing.addButton(actions, setup.t("housing.project.askRoommate"), () => {
                    setup.Housing.askRoommateForHelp(id);
                    setup.GameModal.close({ silent: true });
                    setup.Housing.openPanel();
                }, { disabled: !setup.Housing.roommateIsHome() });
            }
            if (instance.helperId) {
                const helper = setup.Housing.projectHelper(instance);
                const helperText = document.createElement("p");
                helperText.className = "housing-helper-note";
                helperText.textContent = setup.t("housing.project.helper", { name: helper ? setup.World.encounterName(helper) : setup.t("ui.unknown") });
                content.appendChild(helperText);
            }
        }
        content.append(details, actions);
    }, "housing-project-modal");
};

setup.Housing.openMaintenance = function (track) {
    if (!setup.Housing.isAtHome()) return false;
    const housing = setup.Housing.ensure();
    setup.GameModal.open(setup.t("housing.maintenance.title", { track: setup.Housing.trackName(track) }), content => {
        const material = setup.Housing.maintenanceMaterial(track);
        const text = document.createElement("p");
        text.textContent = setup.t("housing.maintenance.description", { condition: Math.round(housing.durability[track]), material: setup.Housing.materialName(material) });
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        [2, 5].forEach(hours => setup.Housing.addButton(actions, setup.t("housing.maintenance.work", { hours }), () => {
            setup.Housing.requestMaintenance(track, hours);
        }, { disabled: setup.Housing.materialCount(material) < 1 }));
        content.append(text, actions);
    }, "housing-maintenance-modal");
};

setup.Housing.renderTrackCard = function (container, track, options) {
    const housing = setup.Housing.ensure();
    const readOnly = Boolean(options && options.readOnly) || !setup.Housing.isAtHome();
    const data = setup.Housing.TRACKS[track];
    const card = document.createElement("article");
    card.className = "housing-track-card";
    const title = document.createElement("h3");
    title.textContent = setup.Housing.trackName(track);
    const status = document.createElement("p");
    status.className = "housing-track-status";
    status.textContent = setup.Housing.conditionLabel(track);
    const effect = document.createElement("p");
    effect.textContent = setup.t(`housing.track.${track}.effect.${Math.min(Number(housing.levels[track]) || 0, data.max)}`);
    const actions = document.createElement("div");
    actions.className = "central-inline-actions";
    const nextId = setup.Housing.projectIdFor(track);
    if ((Number(housing.levels[track]) || 0) < data.max) {
        const instance = housing.projects[nextId];
        const label = instance && instance.status === "active"
            ? setup.t("housing.project.continue", { progress: Math.floor(instance.progress), total: setup.Housing.PROJECTS[nextId].hours })
            : setup.t("housing.project.viewNext");
        setup.Housing.addButton(actions, label, () => setup.Housing.openProject(nextId, { readOnly }));
    }
    if (!readOnly && Number(housing.durability[track]) < 90) {
        setup.Housing.addButton(actions, setup.t("housing.maintenance.action"), () => setup.Housing.openMaintenance(track));
    }
    card.append(title, status, effect, actions);
    container.appendChild(card);
};

setup.Housing.openStorage = function () {
    const housing = setup.Housing.ensure();
    setup.GameModal.open(setup.t("housing.storage.title"), content => {
        const makeSection = (titleKey, source, capacity) => {
            const items = setup.Housing.storageItemsFor(source, housing);
            const supplies = setup.Housing.storageSuppliesFor(source, housing);
            const used = setup.Housing.storageUsed(source, housing);
            const section = document.createElement("section");
            section.className = "record-modal-section housing-storage-section";
            const title = document.createElement("h3");
            title.textContent = setup.t(titleKey, { count: used, capacity });
            section.appendChild(title);
            if (used < 1) {
                const empty = document.createElement("p");
                empty.textContent = setup.t("housing.storage.empty");
                section.appendChild(empty);
            } else {
                const list = document.createElement("div");
                list.className = "housing-storage-list";
                Object.keys(setup.Housing.STORABLE_SUPPLIES).forEach(resource => {
                    const amount = Math.max(0, Math.floor(Number(supplies[resource]) || 0));
                    if (amount < 1) return;
                    const row = document.createElement("div");
                    row.className = "housing-storage-row";
                    const name = document.createElement("span");
                    name.textContent = setup.t("housing.storage.supplyAmount", {
                        item: setup.Housing.supplyName(resource),
                        amount
                    });
                    setup.Housing.addButton(row, setup.t("housing.storage.retrieve"), () => setup.Housing.retrieveStoredSupply(resource, source), {
                        disabled: setup.Inventory && !setup.Inventory.canAdd(1),
                        title: setup.Inventory && !setup.Inventory.canAdd(1)
                            ? setup.t("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() })
                            : ""
                    });
                    row.prepend(name);
                    list.appendChild(row);
                });
                items.forEach((itemId, index) => {
                    const row = document.createElement("div");
                    row.className = "housing-storage-row";
                    const hinted = setup.Inventory ? setup.Inventory.hintedName(itemId) : null;
                    const name = hinted ? hinted.wrapper : document.createElement("span");
                    if (!hinted) name.textContent = setup.t(`item.${itemId}`, {}, itemId);
                    setup.Housing.addButton(row, setup.t("housing.storage.retrieve"), () => setup.Housing.retrieveStoredItem(index, source), {
                        disabled: setup.Inventory && !setup.Inventory.canAdd(1),
                        title: setup.Inventory && !setup.Inventory.canAdd(1)
                            ? setup.t("inventory.full", { count: setup.Inventory.count(), capacity: setup.Inventory.capacity() })
                            : ""
                    });
                    row.prepend(name);
                    if (hinted?.detail) row.appendChild(hinted.detail);
                    list.appendChild(row);
                });
                section.appendChild(list);
            }
            content.appendChild(section);
        };
        makeSection("housing.storage.normal", "stored", setup.Housing.storageCapacity());
        makeSection("housing.storage.hidden", "hidden", setup.Housing.hideoutCapacity());

        if ((Number(housing.levels.hideout) || 0) >= 1) {
            const tokens = document.createElement("section");
            tokens.className = "record-modal-section housing-storage-section housing-token-storage";
            const tokenTitle = document.createElement("h3");
            tokenTitle.textContent = setup.t("housing.storage.tokens.title");
            const balances = document.createElement("dl");
            balances.className = "inventory-resource-grid";
            const appendBalance = (labelKey, amount) => {
                const dt = document.createElement("dt");
                const dd = document.createElement("dd");
                dt.textContent = setup.t(labelKey);
                dd.textContent = String(amount);
                balances.append(dt, dd);
            };
            const carriedTokens = Math.max(0, Math.floor(Number(setup.Economy.tokens()) || 0));
            const hiddenTokens = Math.max(0, Math.floor(Number(housing.hiddenTokens) || 0));
            appendBalance("housing.storage.tokens.carried", carriedTokens);
            appendBalance("housing.storage.tokens.hidden", hiddenTokens);

            const tokenActions = document.createElement("div");
            tokenActions.className = "central-inline-actions";
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.deposit1"), () => setup.Housing.depositHiddenTokens(1), { disabled: carriedTokens < 1 });
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.deposit5"), () => setup.Housing.depositHiddenTokens(5), { disabled: carriedTokens < 5 });
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.depositAll"), () => setup.Housing.depositHiddenTokens("all"), { disabled: carriedTokens < 1 });
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.withdraw1"), () => setup.Housing.withdrawHiddenTokens(1), { disabled: hiddenTokens < 1 });
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.withdraw5"), () => setup.Housing.withdrawHiddenTokens(5), { disabled: hiddenTokens < 5 });
            setup.Housing.addButton(tokenActions, setup.t("housing.storage.tokens.withdrawAll"), () => setup.Housing.withdrawHiddenTokens("all"), { disabled: hiddenTokens < 1 });
            tokens.append(tokenTitle, balances, tokenActions);
            content.appendChild(tokens);
        }

        const inventory = Array.isArray(setup.Economy.inventory()) ? setup.Economy.inventory() : [];
        const carriedSupplyEntries = Object.keys(setup.Housing.STORABLE_SUPPLIES)
            .filter(resource => Math.max(0, Math.floor(setup.Economy.supply(resource) || 0)) > 0);
        const available = document.createElement("section");
        available.className = "record-modal-section housing-storage-section";
        const title = document.createElement("h3");
        title.textContent = setup.t("housing.storage.carried");
        available.appendChild(title);
        if (!inventory.length && carriedSupplyEntries.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = setup.t("housing.storage.carriedEmpty");
            available.appendChild(empty);
        } else {
            const list = document.createElement("div");
            list.className = "housing-storage-list";
            carriedSupplyEntries.forEach(resource => {
                const amount = Math.max(0, Math.floor(setup.Economy.supply(resource) || 0));
                const row = document.createElement("div");
                row.className = "housing-storage-row";
                const name = document.createElement("span");
                name.textContent = setup.t("housing.storage.supplyAmount", {
                    item: setup.Housing.supplyName(resource),
                    amount
                });
                row.appendChild(name);
                setup.Housing.addButton(row, setup.t("housing.storage.store"), () => setup.Housing.moveSupplyToStorage(resource, "stored"), {
                    disabled: !setup.Housing.storageHasRoom("stored", 1)
                });
                setup.Housing.addButton(row, setup.t("housing.storage.hide"), () => setup.Housing.moveSupplyToStorage(resource, "hidden"), {
                    disabled: !setup.Housing.storageHasRoom("hidden", 1)
                });
                list.appendChild(row);
            });
            inventory.forEach((itemId, index) => {
                const row = document.createElement("div");
                row.className = "housing-storage-row";
                const name = document.createElement("span");
                name.textContent = setup.Inventory ? setup.Inventory.itemName(itemId) : setup.t(`item.${itemId}`, {}, itemId);
                row.appendChild(name);
                const removalBlocked = setup.Inventory && !setup.Inventory.canRemoveAt(index, { silent: true });
                setup.Housing.addButton(row, setup.t("housing.storage.store"), () => setup.Housing.moveInventoryItem(index, "stored"), {
                    disabled: removalBlocked || !setup.Housing.storageHasRoom("stored", 1),
                    title: removalBlocked ? setup.t("inventory.containerRequired") : ""
                });
                setup.Housing.addButton(row, setup.t("housing.storage.hide"), () => setup.Housing.moveInventoryItem(index, "hidden"), {
                    disabled: removalBlocked || !setup.Housing.storageHasRoom("hidden", 1),
                    title: removalBlocked ? setup.t("inventory.containerRequired") : ""
                });
                list.appendChild(row);
            });
            available.appendChild(list);
        }
        content.appendChild(available);
    }, "housing-storage-modal");
};

setup.Housing.openMaterials = function () {
    const housing = setup.Housing.ensure();
    setup.GameModal.open(setup.t("housing.materials.title"), content => {
        const grid = document.createElement("dl");
        grid.className = "housing-material-inventory";
        Object.keys(setup.Housing.MATERIALS).forEach(id => {
            const count = Number(housing.materials[id]) || 0;
            if (count <= 0) return;
            const dt = document.createElement("dt"); dt.textContent = setup.Housing.materialName(id);
            const dd = document.createElement("dd"); dd.textContent = String(count);
            grid.append(dt, dd);
        });
        if (!grid.children.length) {
            const empty = document.createElement("p");
            empty.textContent = setup.t("housing.materials.empty");
            content.appendChild(empty);
        } else content.appendChild(grid);
    }, "housing-materials-modal");
};

setup.Housing.openPanel = function (options) {
    const housing = setup.Housing.ensure();
    const readOnly = Boolean(options && options.readOnly) || !setup.Housing.isAtHome();
    if (!housing.assigned || housing.type === "none") return;
    setup.GameModal.open(setup.t("housing.panel.title"), content => {
        const summary = document.createElement("section");
        summary.className = "central-summary housing-summary";
        setup.Housing.renderInfo(summary, setup.t("housing.panel.type"), setup.t(`housing.type.${housing.type}`));
        setup.Housing.renderInfo(summary, setup.t("housing.rent.label"), setup.Housing.billingSummary());
    if (housing.billing?.arrears > 0 && housing.billing?.overdueSinceDay) {
        const days=Math.max(0,setup.Housing.EVICTION_GRACE_DAYS -
            (setup.WorldState.currentDay()-housing.billing.overdueSinceDay));
        setup.Housing.renderInfo(summary, setup.t("housing.rent.warningLabel"),
            setup.t("housing.rent.evictionWarning",{amount:housing.billing.arrears,days}));
    }
        setup.Housing.renderInfo(summary, setup.t("housing.panel.condition"), setup.Housing.overallLabel());
        setup.Housing.renderInfo(summary, setup.t("housing.panel.water"), setup.t("housing.panel.waterValue", { clean: Math.floor(housing.water.clean), rain: Math.floor(housing.water.rain), capacity: housing.water.capacity }));
        setup.Housing.renderInfo(summary, setup.t("housing.panel.energy"), setup.t("housing.panel.energyValue", { charge: Math.floor(housing.energy.charge), capacity: housing.energy.capacity }));
        content.appendChild(summary);
        setup.Housing.renderResult(content, housing);

        ["structure", "comfort", "security", "autonomy"].forEach(group => {
            const section = document.createElement("section");
            section.className = "record-modal-section housing-panel-section";
            const heading = document.createElement("h3");
            heading.textContent = setup.t(`housing.group.${group}`);
            const grid = document.createElement("div");
            grid.className = "housing-track-grid";
            Object.keys(setup.Housing.TRACKS).filter(track => setup.Housing.TRACKS[track].group === group).forEach(track => setup.Housing.renderTrackCard(grid, track, { readOnly }));
            section.append(heading, grid);
            content.appendChild(section);
        });

    }, "housing-panel-modal");
};

setup.Housing.openHomeEvent = function () {
    const housing = setup.Housing.ensure();
    const event = housing.homeEvent;
    if (!event || event.resolved) return;
    if ((!event.actorId && (!Array.isArray(event.actorIds) || !event.actorIds.length)) && !["leak", "ash"].includes(event.type)) {
        setup.Housing.bindHomeEventActors(event, housing);
    }
    const actors = setup.Housing.homeEventActors(event);
    const baseTitle = setup.t(`housing.event.${event.type}.title`);
    const actorLabel = actors.length ? actors.map(person => setup.World.encounterName(person)).join(", ") : "";
    const title = actorLabel ? `${baseTitle} — ${actorLabel}` : baseTitle;
    setup.GameModal.open(title, content => {
        const text = document.createElement("p");
        const repeat = event.type === "racket" && setup.HousingRacket
            && setup.HousingRacket.ensure().phase === "active";
        text.textContent = repeat ? setup.t("goal064.racket.returnDescription")
            : setup.t(`housing.event.${event.type}.description`);
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        const choices = {
            intrusion: ["confront", "secure", "ignore"],
            leak: ["repair", "contain", "ignore"],
            ash: ["clean", "seal", "ignore"],
            roommate: ["discuss", "yield", "ignore"],
            neighbor: ["help", "refuse", "ignore"],
            racket: ["pay", "negotiate", "confront", "ignore"],
            service: ["honor", "refuse"]
        }[event.type] || ["ignore"];
        if (event.type === "racket" && setup.HousingRacket
            && setup.HousingRacket.supporters().length >= 3) choices.push("standWithFriends");
        choices.forEach(choice => setup.Housing.addButton(actions, setup.t(choice === "standWithFriends"
            ? "goal064.racket.standWithFriends" : `housing.event.choice.${choice}`), () => {
            setup.GameModal.close({ silent: true });
            setup.Housing.resolveHomeEvent(choice);
        }, { disabled: event.type === "racket" && choice === "pay" && Number(setup.Economy.tokens()) < 3 }));
        content.append(text, actions);
    }, "housing-event-modal");
};

setup.Housing.renderHomePanel = function (container) {
    const housing = setup.Housing.ensure();
    if (!housing.assigned || housing.type === "none") return;
    setup.Housing.maybeHomeEvent();
    const wrapper = document.createElement("div");
    wrapper.className = "district-panel central-square-panel housing-home-panel";
    const summary = document.createElement("section");
    summary.className = "central-summary housing-home-summary";
    setup.Housing.renderInfo(summary, setup.t("housing.panel.condition"), setup.Housing.overallLabel());
    setup.Housing.renderInfo(summary, setup.t("housing.rent.label"), setup.Housing.billingSummary());
    setup.Housing.renderInfo(summary, setup.t("housing.panel.water"), setup.t("housing.panel.waterShort", { clean: Math.floor(housing.water.clean) }));
    wrapper.appendChild(summary);
    setup.Sabotage.appendDistrictWarnings(wrapper, 10);
    setup.Housing.renderResult(wrapper, housing);

    const daily = document.createElement("section");
    daily.className = "district-actions central-action-group housing-action-group";
    const title = document.createElement("h2"); title.textContent = setup.t("housing.home.daily");
    const desc = document.createElement("p"); desc.textContent = setup.t("housing.home.daily.description");
    const actions = document.createElement("div"); actions.className = "central-action-list";
    setup.Housing.addButton(actions, setup.t("housing.home.rest2"), () => setup.Housing.requestRest(2));
    [4, 6, 8].forEach(hours => {
        setup.Housing.addButton(actions, setup.t("housing.home.sleepHours", { hours }), () => setup.Housing.requestRest(hours));
    });
    setup.Housing.addButton(actions, setup.t("housing.home.meal"), setup.Housing.prepareMeal, { disabled: (Number(housing.levels.kitchen) || 0) < 1 || Number(setup.Economy.supply("foodRations")) < 1 });
    setup.Housing.addButton(actions, setup.t("housing.home.drink"), setup.Housing.drinkStoredWater, { disabled: housing.water.clean < 1 });
    setup.Housing.addButton(actions, setup.t("housing.home.fillFlask"), setup.Housing.fillFlask, { disabled: housing.water.clean < 1 });
    daily.append(title, desc, actions);
    wrapper.appendChild(daily);

    const manage = document.createElement("section");
    manage.className = "district-actions central-action-group housing-action-group";
    const manageTitle = document.createElement("h2"); manageTitle.textContent = setup.t("housing.home.manage");
    const manageDesc = document.createElement("p"); manageDesc.textContent = setup.t("housing.home.manage.description");
    const manageActions = document.createElement("div"); manageActions.className = "central-action-list";
    setup.Housing.addButton(manageActions, setup.t("housing.panel.open"), setup.Housing.openPanel);
    if (housing.billing && Number(housing.billing.arrears) > 0) {
        setup.Housing.addButton(manageActions, setup.t("housing.rent.payArrears", { amount: housing.billing.arrears }), setup.Housing.payArrears, {
            disabled: Number(setup.Economy.tokens()) < Number(housing.billing.arrears)
        });
    }
    setup.Housing.addButton(manageActions, setup.t("housing.materials.title"), setup.Housing.openMaterials);
    setup.Housing.addButton(manageActions, setup.t("housing.storage.title"), setup.Housing.openStorage, { disabled: setup.Housing.storageCapacity() < 1 && setup.Housing.hideoutCapacity() < 1 });
    if (housing.homeEvent && !housing.homeEvent.resolved) setup.Housing.addButton(manageActions, setup.t("housing.event.open"), setup.Housing.openHomeEvent, { className: "is-highlighted" });
    manage.append(manageTitle, manageDesc, manageActions);
    wrapper.appendChild(manage);
    if (setup.ArtCareer) setup.ArtCareer.renderHomeAction(wrapper);
    container.appendChild(wrapper);
};

Macro.add("housinghomepanel", { handler() { setup.Housing.renderHomePanel(this.output); } });

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("Housing.openHomeEvent");
