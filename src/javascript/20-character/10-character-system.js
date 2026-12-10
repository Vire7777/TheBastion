"use strict";

/*
 * SOUPIR: The Bastion
 * Character creation data, rules, and interface macros.
 *
 * The character itself is stored as a plain object in setup.PlayerState.character(),
 * so SugarCube can save and restore it safely.
 */

/*
 * Additional translations introduced by the physical build and age systems.
 * They live here so this update only requires replacing character-system.js.
 */
setup.CharacterCreation = class CharacterCreation {
    static get data() {
        return setup.characterData;
    }

    static newCharacter() {
        return {
            name: "",
            nameIsReal: true,
            creationMode: "manual",

            age: 28,
            sex: "female",
            skinTone: "fair",
            eyeColor: "brown",
            hairColor: "brown",
            hairLength: "short",
            height: "average",
            musculature: "light",
            bodyMass: "average",
            distinguishingFeature: "none",

            occupation: "",
            background: "",
            publicBackground: "",
            secretAllegiance: "",

            traits: [],
            ageBurdens: [],
            skillAllocations: {},
            skillAdvances: {},
            skillExperience: {},
            learning: {},
            traitPointBase: 6,

            medicalCleared: false,
            interrogationComplete: false,
            creationComplete: false
        };
    }

    static ensureCharacter() {
        const defaults = CharacterCreation.newCharacter();

        if (!setup.PlayerState.character()) {
            setup.PlayerState.setCharacter(defaults);
        } else {
            const character = setup.PlayerState.character();

            Object.entries(defaults).forEach(([key, value]) => {
                if (!(key in character)) {
                    if (Array.isArray(value)) {
                        character[key] = [];
                    } else if (value && typeof value === "object") {
                        character[key] = {};
                    } else {
                        character[key] = value;
                    }
                }
            });
        }

        setup.PlayerState.character().traits = Array.isArray(setup.PlayerState.character().traits)
            ? setup.PlayerState.character().traits
            : [];
        setup.PlayerState.character().ageBurdens = Array.isArray(setup.PlayerState.character().ageBurdens)
            ? [...new Set(setup.PlayerState.character().ageBurdens)]
            : [];
        /* Save imports and internal edits must not bypass the creation age
           bounds. Do not interpret invalid ages as permission to enter
           adult-only encounters. */
        const currentAge = Number(setup.PlayerState.character().age);
        setup.PlayerState.character().age = Number.isFinite(currentAge)
            ? Math.max(18, Math.min(64, Math.floor(currentAge))) : 28;
        delete setup.PlayerState.character().registeredGender;
        delete setup.PlayerState.character().pronouns;
        CharacterCreation.normalizeAgeBurdens(setup.PlayerState.character());

        return setup.PlayerState.character();
    }

    static tr(key, variables, fallback) {
        return setup.t(key, variables || {}, fallback);
    }

    static compareLocalized(left, right) {
        const locale = typeof setup.getLanguage === "function"
            ? setup.getLanguage()
            : "en";

        return String(left || "").localeCompare(String(right || ""), locale, {
            sensitivity: "base",
            numeric: true
        });
    }

    static sortedByLabel(items, labelGetter) {
        return [...(items || [])].sort((left, right) => {
            return CharacterCreation.compareLocalized(
                labelGetter(left),
                labelGetter(right)
            );
        });
    }

    static collectionPrefix(collectionName) {
        const prefixes = {
            occupations: "occupation",
            backgrounds: "background",
            traits: "trait"
        };
        return prefixes[collectionName] || collectionName;
    }

    static itemText(collectionName, item, field) {
        if (!item) {
            return CharacterCreation.tr("ui.notSelected");
        }

        const prefix = CharacterCreation.collectionPrefix(collectionName);
        return CharacterCreation.tr(
            `${prefix}.${item.id}.${field}`,
            {},
            item[field] || item.name || item.id
        );
    }

    static skillText(skill, field) {
        if (!skill) {
            return CharacterCreation.tr("ui.notSelected");
        }
        return CharacterCreation.tr(
            `skill.${skill.id}.${field}`,
            {},
            skill[field] || skill.name || skill.id
        );
    }

    static label(collectionName, id) {
        const collection = CharacterCreation.data[collectionName] || [];
        const item = collection.find(entry => entry.id === id);
        return item
            ? CharacterCreation.itemText(collectionName, item, "name")
            : id || CharacterCreation.tr("ui.notSelected");
    }

    static optionLabel(collectionName, id) {
        const collection = CharacterCreation.data.options[collectionName] || [];
        const item = collection.find(entry => entry.id === id);
        return item
            ? CharacterCreation.tr(`option.${collectionName}.${id}`, {}, item.name)
            : id || CharacterCreation.tr("ui.notSelected");
    }

    static occupationName(id) {
        const character = CharacterCreation.ensureCharacter();
        if (id === "rondeCollector" && character.age <= 24) {
            return CharacterCreation.tr("occupation.rondeRunner.name");
        }
        return CharacterCreation.label("occupations", id);
    }

    static occupationDescription(id) {
        const item = CharacterCreation.data.occupations.find(entry => entry.id === id);
        if (!item) {
            return "";
        }
        if (id === "rondeCollector" && CharacterCreation.ensureCharacter().age <= 24) {
            return CharacterCreation.tr("occupation.rondeRunner.description");
        }
        return CharacterCreation.itemText("occupations", item, "description");
    }

    static ageSkillPoints(age) {
        const safeAge = Math.max(18, Math.min(64, Number.isFinite(age) ? age : 18));

        if (safeAge <= 24) {
            return 2;
        }
        if (safeAge <= 34) {
            return 3;
        }
        if (safeAge <= 44) {
            return 4;
        }
        if (safeAge <= 54) {
            return 5;
        }
        return 6;
    }

    static ageBurdenRequirement(age) {
        const safeAge = Math.max(18, Math.min(64, Number.isFinite(Number(age)) ? Number(age) : 18));
        if (safeAge <= 34) return 0;
        if (safeAge <= 44) return 1;
        if (safeAge <= 54) return 2;
        return 3;
    }

    static ageBurdenTraits() {
        return CharacterCreation.data.traits.filter(trait => trait.ageBurden && !trait.acquiredOnly);
    }

    static normalizeAgeBurdens(character) {
        const target = character || CharacterCreation.ensureCharacter();
        target.traits = Array.isArray(target.traits) ? [...new Set(target.traits)] : [];
        const validIds = new Set(CharacterCreation.ageBurdenTraits().map(trait => trait.id));
        const required = CharacterCreation.ageBurdenRequirement(target.age);
        const previousBurdens = Array.isArray(target.ageBurdens) ? [...new Set(target.ageBurdens)] : [];
        target.ageBurdens = previousBurdens
            .filter(id => validIds.has(id))
            .slice(0, required);
        const removedBurdens = previousBurdens.filter(id => !target.ageBurdens.includes(id));
        if (removedBurdens.length) {
            target.traits = target.traits.filter(id => !removedBurdens.includes(id));
        }
        target.ageBurdens.forEach(id => {
            if (!target.traits.includes(id)) target.traits.push(id);
        });
        return target.ageBurdens;
    }

    static ageBurdensRemaining() {
        const character = CharacterCreation.ensureCharacter();
        return Math.max(0, CharacterCreation.ageBurdenRequirement(character.age) - character.ageBurdens.length);
    }

    static hasTrait(id) {
        const character = CharacterCreation.ensureCharacter();
        return Array.isArray(character.traits) && character.traits.includes(id);
    }

    static traitConflictForCharacter(id, ignoredId) {
        const character = CharacterCreation.ensureCharacter();
        const trait = CharacterCreation.data.traits.find(entry => entry.id === id);
        if (!trait) return "";
        const selected = character.traits.filter(selectedId => selectedId !== ignoredId);
        const direct = Array.isArray(trait.conflicts)
            ? trait.conflicts.find(conflict => selected.includes(conflict))
            : null;
        if (direct) return CharacterCreation.label("traits", direct);
        const reverse = selected.find(selectedId => {
            const selectedTrait = CharacterCreation.data.traits.find(entry => entry.id === selectedId);
            return selectedTrait && Array.isArray(selectedTrait.conflicts) && selectedTrait.conflicts.includes(id);
        });
        return reverse ? CharacterCreation.label("traits", reverse) : "";
    }

    static toggleAgeBurden(id) {
        const character = CharacterCreation.ensureCharacter();
        CharacterCreation.normalizeAgeBurdens(character);
        const trait = CharacterCreation.data.traits.find(entry => entry.id === id && entry.ageBurden && !entry.acquiredOnly);
        if (!trait) return { ok: false, message: CharacterCreation.tr("traits.ageBurdenUnknown") };

        const existingIndex = character.ageBurdens.indexOf(id);
        if (existingIndex !== -1) {
            character.ageBurdens.splice(existingIndex, 1);
            character.traits = character.traits.filter(traitId => traitId !== id);
            return { ok: true, message: CharacterCreation.tr("traits.ageBurdenRemoved", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
        }

        const required = CharacterCreation.ageBurdenRequirement(character.age);
        if (character.ageBurdens.length >= required) {
            return { ok: false, message: CharacterCreation.tr("traits.ageBurdenFull", { count: required }) };
        }

        const conflict = CharacterCreation.traitConflictForCharacter(id, id);
        if (conflict) {
            return { ok: false, message: CharacterCreation.tr("traits.conflict", { trait: CharacterCreation.itemText("traits", trait, "name"), conflict }) };
        }

        character.ageBurdens.push(id);
        if (!character.traits.includes(id)) character.traits.push(id);
        return { ok: true, message: CharacterCreation.tr("traits.ageBurdenSelected", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
    }

    static occupationAgeLocked(occupation, age) {
        if (!occupation) {
            return false;
        }

        const characterAge = Number.isFinite(age)
            ? age
            : CharacterCreation.ensureCharacter().age;

        if (Number.isFinite(occupation.minAge) && characterAge < occupation.minAge) {
            return true;
        }

        if (Number.isFinite(occupation.maxAge) && characterAge > occupation.maxAge) {
            return true;
        }

        return false;
    }

    static occupationAgeRequirement(occupation) {
        if (!occupation) {
            return "";
        }

        const hasMinimum = Number.isFinite(occupation.minAge);
        const hasMaximum = Number.isFinite(occupation.maxAge);

        if (hasMinimum && hasMaximum) {
            return CharacterCreation.tr("occupation.ageRequirement.range", {
                min: occupation.minAge,
                max: occupation.maxAge
            });
        }

        if (hasMinimum) {
            return CharacterCreation.tr("occupation.ageRequirement.minimum", {
                min: occupation.minAge
            });
        }

        if (hasMaximum) {
            return CharacterCreation.tr("occupation.ageRequirement.maximum", {
                max: occupation.maxAge
            });
        }

        return "";
    }

    static occupationSkillPoints() {
        const character = CharacterCreation.ensureCharacter();
        const occupation = CharacterCreation.data.occupations.find(entry => entry.id === character.occupation);
        const occupationBonus = occupation && occupation.extraSkillPoints
            ? occupation.extraSkillPoints
            : 0;

        return CharacterCreation.ageSkillPoints(character.age) + occupationBonus;
    }

    static strengthCap() {
        const character = CharacterCreation.ensureCharacter();
        const caps = {
            veryLow: 2,
            light: 3,
            developed: 4,
            powerful: 5
        };
        return caps[character.musculature] || 3;
    }

    static agilityCap() {
        const character = CharacterCreation.ensureCharacter();

        const ageCap = character.age >= 55
            ? 3
            : character.age >= 45
                ? 4
                : 5;

        const bodyMassCaps = {
            underweight: 5,
            slim: 5,
            average: 5,
            plump: 4,
            heavy: 3
        };
        const bodyMassCap = bodyMassCaps[character.bodyMass] || 5;

        return Math.min(ageCap, bodyMassCap);
    }

    static enduranceCap() {
        const character = CharacterCreation.ensureCharacter();

        const ageCap = character.age >= 45 ? 4 : 5;
        const bodyMassCap = character.bodyMass === "underweight" ? 3 : 5;

        return Math.min(ageCap, bodyMassCap);
    }

    static maximumStartingSkillLevel() {
        return 5;
    }

    static skillCap(id) {
        if (id === "strength") {
            return CharacterCreation.strengthCap();
        }
        if (id === "agility") {
            return CharacterCreation.agilityCap();
        }
        if (id === "endurance") {
            return CharacterCreation.enduranceCap();
        }
        return CharacterCreation.maximumStartingSkillLevel();
    }

    static selectOccupation(id) {
        const character = CharacterCreation.ensureCharacter();
        const occupation = CharacterCreation.data.occupations.find(entry => entry.id === id);

        if (!occupation || CharacterCreation.occupationAgeLocked(occupation, character.age)) {
            return false;
        }

        character.occupation = id;
        return true;
    }

    static selectBackground(id) {
        const character = CharacterCreation.ensureCharacter();
        const exists = CharacterCreation.data.backgrounds.some(entry => entry.id === id);
        if (!exists) {
            return;
        }

        character.background = id;

        if (id === "fungalFanatic") {
            character.secretAllegiance = id;
            character.publicBackground = "";
        } else {
            character.secretAllegiance = "";
            character.publicBackground = id;
        }
    }

    static selectCoverBackground(id) {
        const character = CharacterCreation.ensureCharacter();
        const valid = CharacterCreation.data.backgrounds.some(
            entry => entry.id === id && entry.id !== "fungalFanatic"
        );
        if (valid) {
            character.publicBackground = id;
        }
    }


    static traitPointsRemaining() {
        const character = CharacterCreation.ensureCharacter();
        CharacterCreation.normalizeAgeBurdens(character);
        const freeBurdens = new Set(character.ageBurdens);
        const spent = character.traits.reduce((total, id) => {
            if (freeBurdens.has(id)) return total;
            const trait = CharacterCreation.data.traits.find(entry => entry.id === id);
            return total + (trait ? trait.cost : 0);
        }, 0);
        return character.traitPointBase - spent;
    }

    static traitConflict(id) {
        return CharacterCreation.traitConflictForCharacter(id, id);
    }

    static toggleTrait(id) {
        const character = CharacterCreation.ensureCharacter();
        const trait = CharacterCreation.data.traits.find(entry => entry.id === id);
        if (!trait || trait.acquiredOnly) {
            return { ok: false, message: CharacterCreation.tr("traits.unknown") };
        }

        const existingIndex = character.traits.indexOf(id);
        if (existingIndex !== -1) {
            if (character.ageBurdens.includes(id)) {
                return { ok: false, message: CharacterCreation.tr("traits.ageBurdenLocked", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
            }
            character.traits.splice(existingIndex, 1);
            return { ok: true, message: CharacterCreation.tr("traits.removed", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
        }

        const conflict = CharacterCreation.traitConflict(id);
        if (conflict) {
            return { ok: false, message: CharacterCreation.tr("traits.conflict", { trait: CharacterCreation.itemText("traits", trait, "name"), conflict }) };
        }

        if (trait.cost > CharacterCreation.traitPointsRemaining()) {
            return { ok: false, message: CharacterCreation.tr("traits.notEnough", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
        }

        character.traits.push(id);
        return { ok: true, message: CharacterCreation.tr("traits.selected", { trait: CharacterCreation.itemText("traits", trait, "name") }) };
    }

    static baseSkillBonuses() {
        const character = CharacterCreation.ensureCharacter();
        const bonuses = {};

        const addBonuses = source => {
            if (!source || !source.skills) {
                return;
            }
            Object.entries(source.skills).forEach(([skillId, value]) => {
                bonuses[skillId] = (bonuses[skillId] || 0) + value;
            });
        };

        addBonuses(CharacterCreation.data.occupations.find(entry => entry.id === character.occupation));
        addBonuses(CharacterCreation.data.backgrounds.find(entry => entry.id === character.background));

        character.traits.forEach(id => {
            addBonuses(CharacterCreation.data.traits.find(entry => entry.id === id));
        });

        return bonuses;
    }

    static startingSkillOverflows() {
        const maximum = CharacterCreation.maximumStartingSkillLevel();

        return Object.entries(CharacterCreation.baseSkillBonuses())
            .filter(([, value]) => Number(value) > maximum)
            .map(([skillId, value]) => ({
                skillId,
                value: Number(value),
                maximum,
                lost: Number(value) - maximum
            }));
    }

    static skillValue(id) {
        const character = CharacterCreation.ensureCharacter();
        const base = CharacterCreation.baseSkillBonuses()[id] || 0;
        const allocated = character.skillAllocations[id] || 0;
        const advanced = character.skillAdvances && Number(character.skillAdvances[id]) || 0;
        /* Negative starting traits already lower a character's innate skill.
         * Once a paid training point is allocated, it must add a visible level;
         * otherwise a -1 background can silently consume that point at zero. */
        return Math.max(0, Math.min(CharacterCreation.skillCap(id), Math.max(0, base) + allocated + advanced));
    }

    static effectiveSkillValue(id) {
        const base = CharacterCreation.skillValue(id);
        const modifier = setup.Drugs && typeof setup.Drugs.skillModifier === "function"
            ? Number(setup.Drugs.skillModifier(id)) || 0
            : 0;
        const toolBonus = setup.Items && typeof setup.Items.activeToolSkillBonus === "function"
            ? setup.Items.activeToolSkillBonus(id) : 0;
        /* +2 belongs to equipped gear, not permanent training or experience.
         * Gear may temporarily take a mastered (5) skill to 6 or 7. */
        const substances = setup.Substances?.skillModifier?.(id) || 0;
        return Math.max(0, Math.min(CharacterCreation.skillCap(id) + 2, base + modifier + toolBonus + substances));
    }

    static allocatedSkillPoints() {
        const character = CharacterCreation.ensureCharacter();
        return Object.values(character.skillAllocations).reduce((total, value) => total + value, 0);
    }

    static skillPointsRemaining() {
        return CharacterCreation.occupationSkillPoints() - CharacterCreation.allocatedSkillPoints();
    }

    static addSkillPoint(id) {
        const character = CharacterCreation.ensureCharacter();
        const skillExists = CharacterCreation.data.skills.some(entry => entry.id === id);
        if (!skillExists || CharacterCreation.skillPointsRemaining() <= 0) {
            return false;
        }

        const allocated = character.skillAllocations[id] || 0;
        if (CharacterCreation.skillValue(id) >= CharacterCreation.skillCap(id)) {
            return false;
        }

        character.skillAllocations[id] = allocated + 1;
        return true;
    }

    static removeSkillPoint(id) {
        const character = CharacterCreation.ensureCharacter();
        const allocated = character.skillAllocations[id] || 0;
        if (allocated <= 0) {
            return false;
        }

        character.skillAllocations[id] = allocated - 1;
        if (character.skillAllocations[id] === 0) {
            delete character.skillAllocations[id];
        }
        return true;
    }

    static skillLevelName(value) {
        const safeValue = Math.max(0, Math.min(5, value));
        return CharacterCreation.tr(`skillLevel.${safeValue}`, {}, CharacterCreation.data.skillLevels[safeValue]);
    }

    static randomChoice(items) {
        return setup.Utils.pick(items);
    }

    static shuffled(items) {
        return setup.Utils.shuffle(items);
    }

    static randomOptionId(collectionName) {
        const collection = CharacterCreation.data.options[collectionName] || [];
        const choice = CharacterCreation.randomChoice(collection);
        return choice ? choice.id : "";
    }

    static generateRandomCharacter() {
        const character = CharacterCreation.newCharacter();
        character.creationMode = "archive";
        character.age = setup.RNG.int(18, 64, "character-randomizer");

        const sexRoll = setup.RNG.next("character-randomizer");
        character.sex = sexRoll < 0.48
            ? "female"
            : sexRoll < 0.96
                ? "male"
                : "intersex";

        const names = {
            female: [
                "Ada", "Alina", "Anja", "Clara", "Dara", "Elena", "Irena", "Jana",
                "Klara", "Lina", "Mara", "Mila", "Nadia", "Nika", "Petra", "Rina",
                "Sara", "Tessa", "Vera", "Zora"
            ],
            male: [
                "Adrian", "Anton", "Boris", "Darin", "Elias", "Ivan", "Jaro", "Leon",
                "Luka", "Marek", "Milan", "Niko", "Oren", "Pavel", "Rian", "Samo",
                "Tomas", "Viktor", "Yuri", "Zoran"
            ],
            intersex: [
                "Alex", "Ari", "Dani", "Eren", "Ira", "Jules", "Kai", "Mika",
                "Neri", "Noa", "Ren", "Sasha", "Sol", "Toni"
            ]
        };
        character.name = CharacterCreation.randomChoice(names[character.sex]) || "Ash";
        character.nameIsReal = setup.RNG.chance(85, "character-randomizer");

        character.skinTone = CharacterCreation.randomOptionId("skinTone");
        character.eyeColor = CharacterCreation.randomOptionId("eyeColor");
        character.hairColor = CharacterCreation.randomOptionId("hairColor");
        character.hairLength = CharacterCreation.randomOptionId("hairLength");
        character.height = CharacterCreation.randomOptionId("height");
        character.musculature = CharacterCreation.randomOptionId("musculature");
        character.bodyMass = CharacterCreation.randomOptionId("bodyMass");

        const features = CharacterCreation.data.options.distinguishingFeature || [];
        if (setup.RNG.chance(45, "character-randomizer")) {
            character.distinguishingFeature = "none";
        } else {
            const markedFeatures = features.filter(feature => feature.id !== "none");
            const feature = CharacterCreation.randomChoice(markedFeatures);
            character.distinguishingFeature = feature ? feature.id : "none";
        }

        const validOccupations = CharacterCreation.data.occupations.filter(
            occupation => !CharacterCreation.occupationAgeLocked(occupation, character.age)
        );
        const occupation = CharacterCreation.randomChoice(validOccupations);
        character.occupation = occupation ? occupation.id : "drifter";

        const publicBackgrounds = CharacterCreation.data.backgrounds.filter(
            background => background.id !== "fungalFanatic"
        );
        const background = CharacterCreation.randomChoice(publicBackgrounds);
        character.background = background ? background.id : "beyondWalls";
        character.publicBackground = character.background;
        character.secretAllegiance = "";

        setup.PlayerState.setCharacter(character);

        const requiredBurdens = CharacterCreation.ageBurdenRequirement(character.age);
        if (requiredBurdens > 0) {
            CharacterCreation.shuffled(CharacterCreation.ageBurdenTraits()).some(trait => {
                if (!CharacterCreation.traitConflictForCharacter(trait.id, trait.id)) {
                    character.ageBurdens.push(trait.id);
                    character.traits.push(trait.id);
                }
                return character.ageBurdens.length >= requiredBurdens;
            });
        }

        const negativeTraits = CharacterCreation.shuffled(
            CharacterCreation.data.traits.filter(trait => trait.cost < 0 && !trait.acquiredOnly && !character.traits.includes(trait.id))
        );
        const positiveTraits = CharacterCreation.shuffled(
            CharacterCreation.data.traits.filter(trait => trait.cost > 0 && !trait.acquiredOnly)
        );

        if (setup.RNG.chance(38, "character-randomizer") && negativeTraits.length > 0) {
            const optionalNegative = negativeTraits.find(trait => !CharacterCreation.traitConflictForCharacter(trait.id, trait.id));
            if (optionalNegative) character.traits.push(optionalNegative.id);
        }

        const targetPositiveTraits = setup.RNG.chance(35, "character-randomizer") ? 1 : 2;
        positiveTraits.some(trait => {
            const conflicting = CharacterCreation.traitConflictForCharacter(trait.id, trait.id);
            if (!conflicting && trait.cost <= CharacterCreation.traitPointsRemaining()) {
                character.traits.push(trait.id);
            }

            return character.traits.filter(id => {
                const selected = CharacterCreation.data.traits.find(entry => entry.id === id);
                return selected && selected.cost > 0;
            }).length >= targetPositiveTraits;
        });

        let remaining = CharacterCreation.occupationSkillPoints();
        let safety = 0;
        while (remaining > 0 && safety < 500) {
            const availableSkills = CharacterCreation.data.skills.filter(
                skill => CharacterCreation.skillValue(skill.id) < CharacterCreation.skillCap(skill.id)
            );

            if (availableSkills.length === 0) {
                break;
            }

            const skill = CharacterCreation.randomChoice(availableSkills);
            character.skillAllocations[skill.id] = (character.skillAllocations[skill.id] || 0) + 1;
            remaining -= 1;
            safety += 1;
        }

        character.medicalCleared = true;
        character.interrogationComplete = true;
        character.creationComplete = true;

        return character;
    }

    static navigate(passage) {
        if (passage) {
            Engine.play(passage);
        }
    }

    static createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (text !== undefined && text !== null) {
            element.textContent = text;
        }
        return element;
    }

    static createSelect(labelText, value, options, onChange) {
        const field = CharacterCreation.createElement("label", "creation-field");
        const label = CharacterCreation.createElement("span", "creation-field-label", labelText);
        const select = CharacterCreation.createElement("select", "creation-select");

        options.forEach(option => {
            const optionKey = option.translationKey || null;
            const optionText = optionKey
                ? CharacterCreation.tr(optionKey, {}, option.name)
                : option.name;
            const node = CharacterCreation.createElement("option", "", optionText);
            node.value = option.id;
            node.selected = option.id === value;
            select.appendChild(node);
        });

        select.addEventListener("change", event => onChange(event.target.value));
        field.append(label, select);
        return field;
    }

    static createContinueButton(label, nextPassage, disabled) {
        const button = CharacterCreation.createElement("button", "creation-continue", label);
        button.type = "button";
        button.disabled = Boolean(disabled);
        button.addEventListener("click", () => CharacterCreation.navigate(nextPassage));
        return button;
    }
};
