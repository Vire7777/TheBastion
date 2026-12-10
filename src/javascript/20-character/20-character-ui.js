"use strict";

/*
 * SOUPIR: The Bastion
 * Character-creation DOM rendering and SugarCube macros.
 * Rules and state manipulation remain in character-system.js.
 */

setup.CharacterCreation.createSkillCapWarning = function () {
    const warning = setup.CharacterCreation.createElement("aside", "creation-skill-cap-warning");
    warning.hidden = true;
    return warning;
};

setup.CharacterCreation.updateSkillCapWarning = function (warning) {
    if (!warning) return;

    const overflows = setup.CharacterCreation.startingSkillOverflows()
        .map(entry => ({
            ...entry,
            skill: setup.CharacterCreation.data.skills.find(candidate => candidate.id === entry.skillId)
        }))
        .filter(entry => entry.skill)
        .sort((left, right) => setup.CharacterCreation.compareLocalized(
            setup.CharacterCreation.skillText(left.skill, "name"),
            setup.CharacterCreation.skillText(right.skill, "name")
        ));

    warning.innerHTML = "";
    warning.hidden = overflows.length === 0;
    if (!overflows.length) return;

    warning.appendChild(setup.CharacterCreation.createElement(
        "strong",
        "creation-skill-cap-warning-title",
        setup.CharacterCreation.tr("skills.capWarningTitle")
    ));

    const list = setup.CharacterCreation.createElement("ul", "creation-skill-cap-warning-list");
    overflows.forEach(entry => {
        list.appendChild(setup.CharacterCreation.createElement(
            "li",
            "creation-skill-cap-warning-entry",
            setup.CharacterCreation.tr("skills.capWarningEntry", {
                skill: setup.CharacterCreation.skillText(entry.skill, "name"),
                value: entry.value,
                max: entry.maximum,
                lost: entry.lost
            })
        ));
    });
    warning.appendChild(list);
};

setup.CharacterCreation.renderMedicalForm = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder medical-builder";

    const grid = setup.CharacterCreation.createElement("div", "creation-form-grid");
    const physicalSummary = setup.CharacterCreation.createElement("div", "creation-note physical-summary");
    const ageSummaryLine = setup.CharacterCreation.createElement("div", "physical-summary-age");
    const limitsSummaryLine = setup.CharacterCreation.createElement("div", "physical-summary-limits");
    physicalSummary.append(ageSummaryLine, limitsSummaryLine);

    const updatePhysicalSummary = () => {
        ageSummaryLine.textContent = setup.CharacterCreation.tr(
            "character.ageAllowance",
            {
                points: setup.CharacterCreation.ageSkillPoints(character.age),
                burdens: setup.CharacterCreation.ageBurdenRequirement(character.age)
            },
            `Age grants ${setup.CharacterCreation.ageSkillPoints(character.age)} free skill points and requires ${setup.CharacterCreation.ageBurdenRequirement(character.age)} age burden(s).`
        );

        limitsSummaryLine.textContent = setup.CharacterCreation.tr(
            "character.personalLimits",
            {
                strength: setup.CharacterCreation.strengthCap(),
                agility: setup.CharacterCreation.agilityCap(),
                endurance: setup.CharacterCreation.enduranceCap()
            },
            `Personal physical limits: Strength ${setup.CharacterCreation.strengthCap()}, ` +
            `Agility ${setup.CharacterCreation.agilityCap()}, Endurance ${setup.CharacterCreation.enduranceCap()}`
        );
    };

    const ageField = setup.CharacterCreation.createElement("label", "creation-field");
    const ageLabel = setup.CharacterCreation.createElement("span", "creation-field-label", setup.CharacterCreation.tr("character.age"));
    const ageInput = setup.CharacterCreation.createElement("input", "creation-input");
    ageInput.type = "number";
    ageInput.min = "18";
    ageInput.max = "64";
    ageInput.value = String(character.age);
    ageInput.addEventListener("change", event => {
        const parsed = Number.parseInt(event.target.value, 10);
        character.age = Math.max(18, Math.min(64, Number.isFinite(parsed) ? parsed : 18));
        setup.CharacterCreation.normalizeAgeBurdens(character);
        event.target.value = String(character.age);
        updatePhysicalSummary();
    });
    ageField.append(ageLabel, ageInput);
    grid.appendChild(ageField);

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.sex"),
        character.sex,
        setup.CharacterCreation.data.options.sex.map(option => ({ ...option, translationKey: `option.sex.${option.id}` })),
        value => { character.sex = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.skinTone"),
        character.skinTone,
        setup.CharacterCreation.data.options.skinTone.map(option => ({ ...option, translationKey: `option.skinTone.${option.id}` })),
        value => { character.skinTone = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.eyeColour"),
        character.eyeColor,
        setup.CharacterCreation.data.options.eyeColor.map(option => ({ ...option, translationKey: `option.eyeColor.${option.id}` })),
        value => { character.eyeColor = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.hairColour"),
        character.hairColor,
        setup.CharacterCreation.data.options.hairColor.map(option => ({ ...option, translationKey: `option.hairColor.${option.id}` })),
        value => { character.hairColor = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.hairLength"),
        character.hairLength,
        setup.CharacterCreation.data.options.hairLength.map(option => ({ ...option, translationKey: `option.hairLength.${option.id}` })),
        value => { character.hairLength = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.height"),
        character.height,
        setup.CharacterCreation.data.options.height.map(option => ({ ...option, translationKey: `option.height.${option.id}` })),
        value => { character.height = value; }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.musculature", {}, "Musculature"),
        character.musculature,
        setup.CharacterCreation.data.options.musculature.map(option => ({ ...option, translationKey: `option.musculature.${option.id}` })),
        value => {
            character.musculature = value;
            updatePhysicalSummary();
        }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.bodyMass", {}, "Body mass"),
        character.bodyMass,
        setup.CharacterCreation.data.options.bodyMass.map(option => ({ ...option, translationKey: `option.bodyMass.${option.id}` })),
        value => {
            character.bodyMass = value;
            updatePhysicalSummary();
        }
    ));

    grid.appendChild(setup.CharacterCreation.createSelect(
        setup.CharacterCreation.tr("character.distinguishingFeature"),
        character.distinguishingFeature,
        setup.CharacterCreation.data.options.distinguishingFeature.map(option => ({ ...option, translationKey: `option.distinguishingFeature.${option.id}` })),
        value => { character.distinguishingFeature = value; }
    ));

    const note = setup.CharacterCreation.createElement(
        "p",
        "creation-note",
        setup.CharacterCreation.tr(
            "character.physicalNote",
            {},
            "All characters are adults aged 18 to 64. Age, musculature and body mass affect free skill points and physical limits."
        )
    );

    const actions = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    actions.appendChild(setup.CharacterCreation.createContinueButton(setup.CharacterCreation.tr("character.continueExam"), nextPassage, false));

    updatePhysicalSummary();
    container.append(grid, physicalSummary, note, actions);
};

setup.CharacterCreation.renderIdentityForm = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder identity-builder";

    const nameField = setup.CharacterCreation.createElement("label", "creation-field creation-field-wide");
    const nameLabel = setup.CharacterCreation.createElement("span", "creation-field-label", setup.CharacterCreation.tr("identity.name"));
    const nameInput = setup.CharacterCreation.createElement("input", "creation-input");
    nameInput.type = "text";
    nameInput.maxLength = 32;
    nameInput.placeholder = setup.CharacterCreation.tr("identity.namePlaceholder");
    nameInput.value = character.name;
    nameField.append(nameLabel, nameInput);

    const truthGroup = setup.CharacterCreation.createElement("div", "identity-truth-group");
    const truthLabel = setup.CharacterCreation.createElement("span", "creation-field-label", setup.CharacterCreation.tr("identity.realName"));
    const realButton = setup.CharacterCreation.createElement("button", "creation-choice-button", setup.CharacterCreation.tr("identity.yes"));
    const falseButton = setup.CharacterCreation.createElement("button", "creation-choice-button", setup.CharacterCreation.tr("identity.no"));
    realButton.type = "button";
    falseButton.type = "button";

    const updateTruthButtons = () => {
        realButton.classList.toggle("selected", character.nameIsReal === true);
        falseButton.classList.toggle("selected", character.nameIsReal === false);
    };
    realButton.addEventListener("click", () => { character.nameIsReal = true; updateTruthButtons(); });
    falseButton.addEventListener("click", () => { character.nameIsReal = false; updateTruthButtons(); });
    truthGroup.append(truthLabel, realButton, falseButton);
    updateTruthButtons();

    const message = setup.CharacterCreation.createElement("p", "creation-message");
    const actions = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createContinueButton(setup.CharacterCreation.tr("identity.continue"), nextPassage, true);
    const validate = () => {
        character.name = nameInput.value.trim();
        const validName = character.name.length >= 2;
        continueButton.disabled = !validName;
        message.textContent = validName ? "" : setup.CharacterCreation.tr("identity.nameTooShort");
    };
    nameInput.addEventListener("input", validate);
    validate();
    actions.appendChild(continueButton);
    container.append(nameField, truthGroup, message, actions);
};

setup.CharacterCreation.renderOccupationSelector = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder";

    const selectedOccupation = setup.CharacterCreation.data.occupations.find(
        occupation => occupation.id === character.occupation
    );

    if (selectedOccupation && setup.CharacterCreation.occupationAgeLocked(selectedOccupation, character.age)) {
        character.occupation = "";
    }

    const grid = setup.CharacterCreation.createElement("div", "creation-card-grid");
    const skillCapWarning = setup.CharacterCreation.createSkillCapWarning();
    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createContinueButton(
        setup.CharacterCreation.tr("occupation.continue"),
        nextPassage,
        !character.occupation
    );

    const render = () => {
        grid.innerHTML = "";

        setup.CharacterCreation.sortedByLabel(
            setup.CharacterCreation.data.occupations,
            occupation => setup.CharacterCreation.occupationName(occupation.id)
        ).forEach(occupation => {
            const ageLocked = setup.CharacterCreation.occupationAgeLocked(occupation, character.age);
            const card = setup.CharacterCreation.createElement("button", "creation-card occupation-card");
            card.type = "button";
            card.disabled = ageLocked;
            card.classList.toggle("age-locked", ageLocked);
            card.classList.toggle("selected", !ageLocked && character.occupation === occupation.id);

            const title = setup.CharacterCreation.createElement(
                "span",
                "creation-card-title",
                setup.CharacterCreation.occupationName(occupation.id)
            );
            const description = setup.CharacterCreation.createElement(
                "span",
                "creation-card-description",
                setup.CharacterCreation.occupationDescription(occupation.id)
            );
            const bonuses = setup.CharacterCreation.createElement("span", "creation-card-bonuses");

            Object.entries(occupation.skills || {})
                .sort(([leftId], [rightId]) => {
                    const leftSkill = setup.CharacterCreation.data.skills.find(entry => entry.id === leftId);
                    const rightSkill = setup.CharacterCreation.data.skills.find(entry => entry.id === rightId);
                    return setup.CharacterCreation.compareLocalized(
                        setup.CharacterCreation.skillText(leftSkill, "name"),
                        setup.CharacterCreation.skillText(rightSkill, "name")
                    );
                })
                .forEach(([skillId, value]) => {
                const skill = setup.CharacterCreation.data.skills.find(entry => entry.id === skillId);
                if (skill) {
                    bonuses.appendChild(setup.CharacterCreation.createElement(
                        "span",
                        "creation-bonus-chip",
                        setup.CharacterCreation.tr("skills.bonus", { value, skill: setup.CharacterCreation.skillText(skill, "name") })
                    ));
                }
            });

            if (occupation.extraSkillPoints) {
                bonuses.appendChild(setup.CharacterCreation.createElement(
                    "span",
                    "creation-bonus-chip",
                    setup.CharacterCreation.tr("skills.freeBonus", { points: occupation.extraSkillPoints })
                ));
            }

            if (ageLocked) {
                bonuses.appendChild(setup.CharacterCreation.createElement(
                    "span",
                    "creation-bonus-chip age-requirement-chip",
                    setup.CharacterCreation.occupationAgeRequirement(occupation)
                ));
            }

            card.append(title, description, bonuses);
            card.addEventListener("click", () => {
                if (!setup.CharacterCreation.selectOccupation(occupation.id)) {
                    return;
                }

                continueButton.disabled = false;
                render();
            });
            grid.appendChild(card);
        });
        setup.CharacterCreation.updateSkillCapWarning(skillCapWarning);
    };

    render();
    footer.appendChild(continueButton);
    container.append(grid, skillCapWarning, footer);
};

setup.CharacterCreation.renderBackgroundSelector = function (container, normalPassage, secretPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder";

    const grid = setup.CharacterCreation.createElement("div", "creation-card-grid");
    const skillCapWarning = setup.CharacterCreation.createSkillCapWarning();
    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createElement("button", "creation-continue", setup.CharacterCreation.tr("background.confirm"));
    continueButton.type = "button";
    continueButton.disabled = !character.background;
    continueButton.addEventListener("click", () => {
        setup.CharacterCreation.navigate(
            character.background === "fungalFanatic" ? secretPassage : normalPassage
        );
    });

    const render = () => {
        grid.innerHTML = "";

        setup.CharacterCreation.sortedByLabel(
            setup.CharacterCreation.data.backgrounds,
            background => setup.CharacterCreation.itemText("backgrounds", background, "name")
        ).forEach(background => {
            const card = setup.CharacterCreation.createElement("button", "creation-card background-card");
            card.type = "button";
            card.classList.toggle("selected", character.background === background.id);
            if (background.secret) {
                card.classList.add("secret-card");
            }

            const title = setup.CharacterCreation.createElement("span", "creation-card-title", setup.CharacterCreation.itemText("backgrounds", background, "name"));
            const description = setup.CharacterCreation.createElement(
                "span",
                "creation-card-description",
                setup.CharacterCreation.itemText("backgrounds", background, "description")
            );
            const bonuses = setup.CharacterCreation.createElement("span", "creation-card-bonuses");

            Object.entries(background.skills || {})
                .sort(([leftId], [rightId]) => {
                    const leftSkill = setup.CharacterCreation.data.skills.find(entry => entry.id === leftId);
                    const rightSkill = setup.CharacterCreation.data.skills.find(entry => entry.id === rightId);
                    return setup.CharacterCreation.compareLocalized(
                        setup.CharacterCreation.skillText(leftSkill, "name"),
                        setup.CharacterCreation.skillText(rightSkill, "name")
                    );
                })
                .forEach(([skillId, value]) => {
                const skill = setup.CharacterCreation.data.skills.find(entry => entry.id === skillId);
                if (skill) {
                    bonuses.appendChild(setup.CharacterCreation.createElement(
                        "span",
                        "creation-bonus-chip",
                        setup.CharacterCreation.tr("skills.bonus", { value, skill: setup.CharacterCreation.skillText(skill, "name") })
                    ));
                }
            });

            if (background.secret) {
                bonuses.appendChild(setup.CharacterCreation.createElement(
                    "span",
                    "creation-bonus-chip secret-chip",
                    setup.CharacterCreation.tr("background.secretAllegiance")
                ));
            }

            card.append(title, description, bonuses);
            card.addEventListener("click", () => {
                setup.CharacterCreation.selectBackground(background.id);
                continueButton.disabled = false;
                render();
            });
            grid.appendChild(card);
        });
        setup.CharacterCreation.updateSkillCapWarning(skillCapWarning);
    };

    render();
    footer.appendChild(continueButton);
    container.append(grid, skillCapWarning, footer);
};

setup.CharacterCreation.renderCoverSelector = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder";

    const warning = setup.CharacterCreation.createElement(
        "p",
        "creation-secret-warning",
        setup.CharacterCreation.tr("cover.warning")
    );
    const grid = setup.CharacterCreation.createElement("div", "creation-card-grid");
    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createContinueButton(
        setup.CharacterCreation.tr("cover.continue"),
        nextPassage,
        !character.publicBackground
    );

    const render = () => {
        grid.innerHTML = "";

        setup.CharacterCreation.sortedByLabel(
            setup.CharacterCreation.data.backgrounds.filter(background => background.id !== "fungalFanatic"),
            background => setup.CharacterCreation.itemText("backgrounds", background, "name")
        ).forEach(background => {
                const card = setup.CharacterCreation.createElement("button", "creation-card background-card");
                card.type = "button";
                card.classList.toggle("selected", character.publicBackground === background.id);

                card.append(
                    setup.CharacterCreation.createElement("span", "creation-card-title", setup.CharacterCreation.itemText("backgrounds", background, "name")),
                    setup.CharacterCreation.createElement("span", "creation-card-description", setup.CharacterCreation.itemText("backgrounds", background, background.coverDescription ? "coverDescription" : "description"))
                );

                card.addEventListener("click", () => {
                    setup.CharacterCreation.selectCoverBackground(background.id);
                    continueButton.disabled = false;
                    render();
                });
                grid.appendChild(card);
            });
    };

    render();
    footer.appendChild(continueButton);
    container.append(warning, grid, footer);
};

setup.CharacterCreation.renderTraitBuilder = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    setup.CharacterCreation.normalizeAgeBurdens(character);
    container.innerHTML = "";
    container.className = "character-builder";

    const status = setup.CharacterCreation.createElement("div", "creation-points-status");
    const burdenStatus = setup.CharacterCreation.createElement("div", "creation-points-status age-burden-status");
    const message = setup.CharacterCreation.createElement("p", "creation-message");
    const skillCapWarning = setup.CharacterCreation.createSkillCapWarning();
    const burdenSection = setup.CharacterCreation.createElement("section", "age-burden-section");
    const burdenTitle = setup.CharacterCreation.createElement("h3", "creation-section-title age-burden-title", setup.CharacterCreation.tr("traits.ageBurdenTitle"));
    const burdenNote = setup.CharacterCreation.createElement("p", "creation-note age-burden-note", setup.CharacterCreation.tr("traits.ageBurdenNote"));
    const burdenList = setup.CharacterCreation.createElement("div", "trait-list age-burden-list");
    const columns = setup.CharacterCreation.createElement("div", "trait-columns");
    const positiveColumn = setup.CharacterCreation.createElement("section", "trait-column");
    const negativeColumn = setup.CharacterCreation.createElement("section", "trait-column");
    const positiveTitle = setup.CharacterCreation.createElement("h3", "creation-section-title positive-title", setup.CharacterCreation.tr("traits.positive"));
    const negativeTitle = setup.CharacterCreation.createElement("h3", "creation-section-title negative-title", setup.CharacterCreation.tr("traits.negative"));
    const positiveList = setup.CharacterCreation.createElement("div", "trait-list");
    const negativeList = setup.CharacterCreation.createElement("div", "trait-list");
    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createContinueButton(setup.CharacterCreation.tr("traits.continue"), nextPassage, false);

    const createTraitCard = (trait, mode) => {
        const burdenSelected = character.ageBurdens.includes(trait.id);
        const selected = mode === "burden" ? burdenSelected : character.traits.includes(trait.id);
        const card = setup.CharacterCreation.createElement("button", "trait-card");
        card.type = "button";
        card.classList.toggle("selected", selected);
        card.classList.toggle("age-burden-card", mode === "burden");
        card.classList.add(mode === "burden" || trait.cost < 0 ? "negative-trait" : "positive-trait");

        const heading = setup.CharacterCreation.createElement("span", "trait-card-heading");
        const name = setup.CharacterCreation.createElement("strong", "trait-name", setup.CharacterCreation.itemText("traits", trait, "name"));
        let costText;
        if (mode === "burden" || burdenSelected) {
            costText = setup.CharacterCreation.tr("traits.ageBurdenCost");
        } else {
            costText = trait.cost >= 0
                ? setup.CharacterCreation.tr("traits.cost", { points: trait.cost })
                : setup.CharacterCreation.tr("traits.gain", { points: Math.abs(trait.cost) });
        }
        const cost = setup.CharacterCreation.createElement("span", "trait-cost", costText);
        const description = setup.CharacterCreation.createElement("span", "trait-description", setup.CharacterCreation.itemText("traits", trait, "description"));
        heading.append(name, cost);
        card.append(heading, description);

        card.addEventListener("click", () => {
            const result = mode === "burden"
                ? setup.CharacterCreation.toggleAgeBurden(trait.id)
                : setup.CharacterCreation.toggleTrait(trait.id);
            message.textContent = result.message;
            message.classList.toggle("creation-error", !result.ok);
            render();
        });
        return card;
    };

    const render = () => {
        setup.CharacterCreation.normalizeAgeBurdens(character);
        const remaining = setup.CharacterCreation.traitPointsRemaining();
        const requiredBurdens = setup.CharacterCreation.ageBurdenRequirement(character.age);
        const selectedBurdens = character.ageBurdens.length;
        status.textContent = setup.CharacterCreation.tr("traits.pointsRemaining", { points: remaining });
        status.classList.toggle("points-negative", remaining < 0);
        burdenStatus.textContent = setup.CharacterCreation.tr("traits.ageBurdenStatus", {
            selected: selectedBurdens,
            required: requiredBurdens
        });
        burdenStatus.classList.toggle("points-negative", selectedBurdens !== requiredBurdens);
        continueButton.disabled = remaining < 0 || selectedBurdens !== requiredBurdens;
        burdenList.innerHTML = "";
        positiveList.innerHTML = "";
        negativeList.innerHTML = "";

        burdenSection.hidden = requiredBurdens === 0;
        burdenStatus.hidden = requiredBurdens === 0;
        if (requiredBurdens > 0) {
            setup.CharacterCreation.sortedByLabel(
                setup.CharacterCreation.ageBurdenTraits(),
                trait => setup.CharacterCreation.itemText("traits", trait, "name")
            ).forEach(trait => burdenList.appendChild(createTraitCard(trait, "burden")));
        }

        const sortedTraits = setup.CharacterCreation.sortedByLabel(
            setup.CharacterCreation.data.traits.filter(trait => !trait.acquiredOnly && !character.ageBurdens.includes(trait.id)),
            trait => setup.CharacterCreation.itemText("traits", trait, "name")
        );

        sortedTraits.forEach(trait => {
            const card = createTraitCard(trait, "normal");
            (trait.cost >= 0 ? positiveList : negativeList).appendChild(card);
        });

        setup.CharacterCreation.updateSkillCapWarning(skillCapWarning);
    };

    burdenSection.append(burdenTitle, burdenNote, burdenList);
    positiveColumn.append(positiveTitle, positiveList);
    negativeColumn.append(negativeTitle, negativeList);
    columns.append(positiveColumn, negativeColumn);
    footer.appendChild(continueButton);
    render();
    container.append(status, burdenStatus, message, skillCapWarning, burdenSection, columns, footer);
};

setup.CharacterCreation.renderSkillBuilder = function (container, nextPassage) {
    container.innerHTML = "";
    container.className = "character-builder";

    const status = setup.CharacterCreation.createElement("div", "creation-points-status");
    const groups = setup.CharacterCreation.createElement("div", "skill-groups");
    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions");
    const continueButton = setup.CharacterCreation.createContinueButton(setup.CharacterCreation.tr("skills.complete"), nextPassage, true);

    const render = () => {
        const remaining = setup.CharacterCreation.skillPointsRemaining();
        status.textContent = setup.CharacterCreation.tr("skills.pointsRemaining", { points: remaining });
        continueButton.disabled = remaining !== 0;
        groups.innerHTML = "";

        setup.CharacterCreation.data.skillCategories.forEach(category => {
            const section = setup.CharacterCreation.createElement("section", "skill-group");
            const title = setup.CharacterCreation.createElement("h3", "creation-section-title", setup.CharacterCreation.tr(`skillCategory.${category.id}`, {}, category.name));
            const list = setup.CharacterCreation.createElement("div", "skill-list");

            setup.CharacterCreation.sortedByLabel(
                setup.CharacterCreation.data.skills.filter(skill => skill.category === category.id),
                skill => setup.CharacterCreation.skillText(skill, "name")
            ).forEach(skill => {
                    const row = setup.CharacterCreation.createElement("div", "skill-row");
                    const info = setup.CharacterCreation.createElement("div", "skill-info");
                    const name = setup.CharacterCreation.createElement("strong", "skill-name", setup.CharacterCreation.skillText(skill, "name"));
                    const description = setup.CharacterCreation.createElement("span", "skill-description", setup.CharacterCreation.skillText(skill, "description"));
                    const controls = setup.CharacterCreation.createElement("div", "skill-controls");
                    const minus = setup.CharacterCreation.createElement("button", "skill-button", "−");
                    const plus = setup.CharacterCreation.createElement("button", "skill-button", "+");
                    const value = setup.CharacterCreation.skillValue(skill.id);
                    const allocated = setup.CharacterCreation.ensureCharacter().skillAllocations[skill.id] || 0;
                    const personalCap = setup.CharacterCreation.skillCap(skill.id);
                    const capLabel = personalCap < 5
                        ? ` · ${setup.CharacterCreation.tr("skills.personalMaximum", { max: personalCap }, `Personal maximum: ${personalCap}`)}`
                        : "";
                    const valueText = setup.CharacterCreation.createElement(
                        "span",
                        "skill-value",
                        `${value} — ${setup.CharacterCreation.skillLevelName(value)}${capLabel}`
                    );

                    minus.type = "button";
                    plus.type = "button";
                    minus.disabled = allocated <= 0;
                    plus.disabled = remaining <= 0 || value >= personalCap;
                    minus.addEventListener("click", () => {
                        setup.CharacterCreation.removeSkillPoint(skill.id);
                        render();
                    });
                    plus.addEventListener("click", () => {
                        setup.CharacterCreation.addSkillPoint(skill.id);
                        render();
                    });

                    info.append(name, description);
                    controls.append(minus, valueText, plus);
                    row.append(info, controls);
                    list.appendChild(row);
                });

            section.append(title, list);
            groups.appendChild(section);
        });
    };

    footer.appendChild(continueButton);
    render();
    container.append(status, groups, footer);
};

setup.CharacterCreation.renderReview = function (container, nextPassage) {
    const character = setup.CharacterCreation.ensureCharacter();
    container.innerHTML = "";
    container.className = "character-builder character-review";

    const record = setup.CharacterCreation.createElement("div", "intake-record");
    const header = setup.CharacterCreation.createElement("div", "intake-record-header");
    header.append(
        setup.CharacterCreation.createElement("span", "record-kicker", setup.CharacterCreation.tr("record.kicker")),
        setup.CharacterCreation.createElement("h2", "record-title", character.name || setup.CharacterCreation.tr("record.unnamed"))
    );

    const details = setup.CharacterCreation.createElement("dl", "record-details");
    const addDetail = (term, value, secret) => {
        const dt = setup.CharacterCreation.createElement("dt", secret ? "record-secret" : "", term);
        const dd = setup.CharacterCreation.createElement("dd", secret ? "record-secret" : "", value);
        details.append(dt, dd);
    };

    addDetail(setup.CharacterCreation.tr("record.age"), String(character.age));
    addDetail(setup.CharacterCreation.tr("record.sex"), setup.CharacterCreation.optionLabel("sex", character.sex));
    addDetail(setup.CharacterCreation.tr("record.occupation"), setup.CharacterCreation.occupationName(character.occupation));
    addDetail(setup.CharacterCreation.tr("record.background"), setup.CharacterCreation.label("backgrounds", character.publicBackground));
    if (character.secretAllegiance) {
        addDetail(setup.CharacterCreation.tr("record.hidden"), setup.CharacterCreation.label("backgrounds", character.secretAllegiance), true);
    }
    addDetail(setup.CharacterCreation.tr("record.nameDeclared"), character.nameIsReal ? setup.CharacterCreation.tr("record.realName") : setup.CharacterCreation.tr("record.falseName"));

    const appearance = setup.CharacterCreation.createElement("section", "record-section");
    appearance.appendChild(setup.CharacterCreation.createElement("h3", "record-section-title", setup.CharacterCreation.tr("record.medical")));
    appearance.appendChild(setup.CharacterCreation.createElement(
        "p",
        "record-paragraph",
        setup.CharacterCreation.tr("record.medicalSentencePhysical", {
            height: setup.CharacterCreation.optionLabel("height", character.height),
            musculature: setup.CharacterCreation.optionLabel("musculature", character.musculature),
            bodyMass: setup.CharacterCreation.optionLabel("bodyMass", character.bodyMass),
            skinTone: setup.CharacterCreation.optionLabel("skinTone", character.skinTone),
            eyeColor: setup.CharacterCreation.optionLabel("eyeColor", character.eyeColor),
            hairLength: setup.CharacterCreation.optionLabel("hairLength", character.hairLength),
            hairColor: setup.CharacterCreation.optionLabel("hairColor", character.hairColor),
            feature: setup.CharacterCreation.optionLabel("distinguishingFeature", character.distinguishingFeature)
        },
        `${setup.CharacterCreation.optionLabel("height", character.height)}; ` +
        `${setup.CharacterCreation.optionLabel("musculature", character.musculature)} musculature; ` +
        `${setup.CharacterCreation.optionLabel("bodyMass", character.bodyMass)} body mass; ` +
        `${setup.CharacterCreation.optionLabel("skinTone", character.skinTone)} skin; ` +
        `${setup.CharacterCreation.optionLabel("eyeColor", character.eyeColor)} eyes; ` +
        `${setup.CharacterCreation.optionLabel("hairLength", character.hairLength)} ` +
        `${setup.CharacterCreation.optionLabel("hairColor", character.hairColor)} hair. ` +
        `Distinguishing feature: ${setup.CharacterCreation.optionLabel("distinguishingFeature", character.distinguishingFeature)}.`)
    ));

    const traitsSection = setup.CharacterCreation.createElement("section", "record-section");
    traitsSection.appendChild(setup.CharacterCreation.createElement("h3", "record-section-title", setup.CharacterCreation.tr("record.traits")));
    const traitList = setup.CharacterCreation.createElement("div", "record-chip-list");
    if (character.traits.length === 0) {
        traitList.appendChild(setup.CharacterCreation.createElement("span", "record-muted", setup.CharacterCreation.tr("record.none")));
    } else {
        [...character.traits]
            .sort((leftId, rightId) => setup.CharacterCreation.compareLocalized(
                setup.CharacterCreation.label("traits", leftId),
                setup.CharacterCreation.label("traits", rightId)
            ))
            .forEach(id => {
                const burden = character.ageBurdens.includes(id);
                traitList.appendChild(setup.CharacterCreation.createElement(
                    "span",
                    burden ? "record-chip age-burden-chip" : "record-chip",
                    burden
                        ? setup.CharacterCreation.tr("record.ageBurdenTrait", { trait: setup.CharacterCreation.label("traits", id) })
                        : setup.CharacterCreation.label("traits", id)
                ));
            });
    }
    traitsSection.appendChild(traitList);

    const skillsSection = setup.CharacterCreation.createElement("section", "record-section");
    skillsSection.appendChild(setup.CharacterCreation.createElement("h3", "record-section-title", setup.CharacterCreation.tr("record.skills")));
    const skillList = setup.CharacterCreation.createElement("div", "record-skill-list");
    const usefulSkills = setup.CharacterCreation.data.skills
        .map(skill => ({ ...skill, value: setup.CharacterCreation.effectiveSkillValue(skill.id) }))
        .filter(skill => skill.value > 0)
        .sort((left, right) => setup.CharacterCreation.compareLocalized(
            setup.CharacterCreation.skillText(left, "name"),
            setup.CharacterCreation.skillText(right, "name")
        ));

    usefulSkills.forEach(skill => {
        const row = setup.CharacterCreation.createElement("div", "record-skill");
        const name = setup.CharacterCreation.createElement("span", "record-skill-name", setup.CharacterCreation.skillText(skill, "name"));
        const value = setup.CharacterCreation.createElement("span", "record-skill-value", `${skill.value} — ${setup.CharacterCreation.skillLevelName(skill.value)}`);
        row.append(name, value);
        skillList.appendChild(row);
    });
    skillsSection.appendChild(skillList);

    const secretNote = character.secretAllegiance
        ? setup.CharacterCreation.createElement(
            "p",
            "record-secret-note",
            setup.CharacterCreation.tr("record.secretNote")
        )
        : null;

    const footer = setup.CharacterCreation.createElement("div", "creation-footer-actions review-actions");
    const confirm = setup.CharacterCreation.createElement("button", "creation-continue", setup.CharacterCreation.tr("record.confirm"));
    confirm.type = "button";
    confirm.addEventListener("click", () => {
        character.medicalCleared = true;
        character.interrogationComplete = true;
        character.creationComplete = true;
        setup.CharacterCreation.navigate(nextPassage);
    });
    footer.appendChild(confirm);

    record.append(header, details, appearance, traitsSection, skillsSection);
    container.appendChild(record);
    if (secretNote) {
        container.appendChild(secretNote);
    }
    container.appendChild(footer);
};

Macro.add("medicalprofile", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderMedicalForm(container, this.args[0] || "InterrogationIdentity");
    }
});

Macro.add("identityform", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderIdentityForm(container, this.args[0] || "InterrogationOccupation");
    }
});

Macro.add("occupationselector", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderOccupationSelector(container, this.args[0] || "InterrogationBackground");
    }
});

Macro.add("backgroundselector", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderBackgroundSelector(
            container,
            this.args[0] || "InterrogationTraits",
            this.args[1] || "InterrogationCover"
        );
    }
});

Macro.add("coverselector", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderCoverSelector(container, this.args[0] || "InterrogationTraits");
    }
});

Macro.add("traitbuilder", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderTraitBuilder(container, this.args[0] || "InterrogationSkills");
    }
});

Macro.add("skillbuilder", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderSkillBuilder(container, this.args[0] || "IntakeRecord");
    }
});

Macro.add("characterreview", {
    handler() {
        const container = document.createElement("div");
        this.output.appendChild(container);
        setup.CharacterCreation.renderReview(container, this.args[0] || "CharacterCreationComplete");
    }
});
