"use strict";

/*
 * SOUPIR: The Bastion
 * Persistent resident generation, households and social graph.
 */

setup.NPC = setup.NPC || {};

setup.NPC._randomChannel = null;

setup.NPC.randomInt = function (minimum, maximum) {
    return setup.NPC._randomChannel
        ? setup.RNG.int(minimum, maximum, setup.NPC._randomChannel)
        : setup.Utils.randomInt(minimum, maximum);
};

setup.NPC.randomDurationMinutes = function (minimum, maximum) {
    const step = 15;
    const minSlot = Math.ceil(Math.max(0, Number(minimum) || 0) / step);
    const maxSlot = Math.max(minSlot, Math.floor(Math.max(0, Number(maximum) || 0) / step));
    return setup.NPC.randomInt(minSlot, maxSlot) * step;
};

setup.NPC.pick = function (values) {
    return setup.NPC._randomChannel
        ? setup.RNG.pick(values, setup.NPC._randomChannel)
        : setup.Utils.pick(values);
};

setup.NPC.shuffle = function (values) {
    return setup.NPC._randomChannel
        ? setup.RNG.shuffle(values, setup.NPC._randomChannel)
        : setup.Utils.shuffle(values);
};

setup.NPC.withRandomChannel = function (channel, callback) {
    const run = () => {
        const previous = setup.NPC._randomChannel;
        setup.NPC._randomChannel = String(channel || "npc-generation");
        try {
            return callback();
        } finally {
            setup.NPC._randomChannel = previous;
        }
    };
    return setup.Utils && typeof setup.Utils.withRandomChannel === "function"
        ? setup.Utils.withRandomChannel(channel, run)
        : run();
};

setup.NPC.clamp = function (value, minimum, maximum) {
    return setup.Utils.clamp(value, minimum, maximum);
};

setup.NPC.stringHash = function (value) {
    return setup.Utils.stringHash(value);
};

/* Stable for one resident, day and fifteen-minute world step. Reopening
   PEOPLE does not reroll a person's destination while time is unchanged. */
setup.NPC.slotValueForDay = function (person, day, minuteOfDay, salt) {
    const safeDay = Math.max(1, Number(day) || 1);
    const slot = Math.floor((Number(minuteOfDay) || 0) / 15);
    return (setup.NPC.stringHash(`${person.id}:${salt || "default"}`) + (safeDay * 37) + (slot * 53)) >>> 0;
};

setup.NPC.slotValue = function (person, minuteOfDay, salt) {
    return setup.NPC.slotValueForDay(person, setup.WorldState.currentDay(), minuteOfDay, salt);
};

setup.NPC.shiftPosition = function (person, minuteOfDay) {
    if (!person.shift) {
        return null;
    }
    const start = Number(person.shift[0]) || 0;
    const end = Number(person.shift[1]) || 0;
    const duration = ((end - start + 1440) % 1440) || 1440;
    const elapsed = ((Number(minuteOfDay) - start + 1440) % 1440);
    return { start, end, duration, elapsed };
};

setup.NPC.personById = function (id) {
    // Both semantic lookups share the same optional, transient time-step index.
    return setup.NPCState.personById(id);
};

/* Saves made before v0.3.94 may hold a few residents of a third sex. They
   become a woman or a man: the face first, then the first name, then a
   stable roll on the id. Nothing else about them changes. */
setup.NPC.settleBinarySex = function (population) {
    let changed = 0;
    (population || []).forEach(person => {
        if (!person || person.sex === "female" || person.sex === "male") return;
        const face = setup.NPCPortraits && setup.NPCPortraits.of(person);
        const name = String(person.firstName || "");
        person.sex = face && (face.sex === "female" || face.sex === "male") ? face.sex
            : setup.NPC.FIRST_NAMES.female.includes(name) ? "female"
            : setup.NPC.FIRST_NAMES.male.includes(name) ? "male"
            : (setup.RNG.unitFrom(`binary:${person.id}`) < 0.5 ? "female" : "male");
        changed += 1;
    });
    return changed;
};

setup.NPC.namePoolForSex = function (sex) {
    if (sex === "female") {
        return setup.NPC.FIRST_NAMES.female;
    }
    if (sex === "male") {
        return setup.NPC.FIRST_NAMES.male;
    }
    return setup.NPC.FIRST_NAMES.female.concat(setup.NPC.FIRST_NAMES.male);
};

setup.NPC.uniqueName = function (sex, usedNames, preferredFirstName, preferredLastName) {
    let firstName = preferredFirstName || setup.NPC.pick(setup.NPC.namePoolForSex(sex));
    let lastName = preferredLastName || setup.NPC.pick(setup.NPC.LAST_NAMES);
    let fullName = `${firstName} ${lastName}`;
    let attempts = 0;

    // Avoid generated 'Havel Havel' while respecting explicitly authored
    // identities and family surnames.
    while ((usedNames.has(fullName) || firstName === lastName) && attempts < 500) {
        firstName = setup.NPC.pick(setup.NPC.namePoolForSex(sex));
        lastName = preferredLastName || setup.NPC.pick(setup.NPC.LAST_NAMES);
        fullName = `${firstName} ${lastName}`;
        attempts += 1;
    }

    usedNames.add(fullName);
    return { firstName, lastName };
};

setup.NPC.randomAdultAge = function (occupationId) {
    const definition = setup.NPC.OCCUPATIONS[occupationId] || {};
    const minimum = Math.max(18, Number(definition.minAge) || 18);
    const maximum = Math.min(82, Number(definition.maxAge) || 82);

    if (minimum === maximum) {
        return minimum;
    }

    if (maximum <= 24) {
        return setup.NPC.randomInt(minimum, maximum);
    }

    const roll = setup.RNG.next("npc-generation");
    let age;
    if (roll < 0.16) {
        age = setup.NPC.randomInt(18, 24);
    } else if (roll < 0.61) {
        age = setup.NPC.randomInt(25, 44);
    } else if (roll < 0.88) {
        age = setup.NPC.randomInt(45, 59);
    } else {
        age = setup.NPC.randomInt(60, 82);
    }

    return setup.NPC.clamp(age, minimum, maximum);
};

setup.NPC.randomAppearance = function (age) {
    const hairColours = ["black", "darkBrown", "brown", "auburn", "red", "blond"];
    let hairColor = setup.NPC.pick(hairColours);

    if (age >= 60 && setup.RNG.next("npc-generation") < 0.72) {
        hairColor = setup.RNG.next("npc-generation") < 0.58 ? "grey" : "white";
    } else if (age >= 45 && setup.RNG.next("npc-generation") < 0.32) {
        hairColor = "grey";
    }

    return {
        height: setup.NPC.pick(["veryShort", "short", "average", "average", "average", "tall", "tall", "veryTall"]),
        musculature: setup.NPC.pick(["low", "light", "light", "developed", "developed", "powerful"]),
        bodyMass: setup.NPC.pick(["underweight", "slim", "slim", "average", "average", "average", "plump", "heavy"]),
        skinTone: setup.NPC.pick(["veryLight", "light", "light", "olive", "brown", "dark"]),
        eyeColor: setup.NPC.pick(["darkBrown", "brown", "brown", "green", "grey", "blue", "hazel"]),
        hairColor,
        hairLength: setup.NPC.pick(["shaved", "veryShort", "short", "short", "ears", "shoulders", "long"]),
        distinguishingFeature: setup.NPC.pick([
            "none", "none", "none", "none", "burnScar", "missingFinger", "crookedNose", "facialScar",
            "limp", "tattoo", "acidScars", "damagedEar", "birthmark"
        ])
    };
};

setup.NPC.randomPersonality = function () {
    return {
        sociability: setup.NPC.randomInt(10, 90),
        empathy: setup.NPC.randomInt(10, 90),
        courage: setup.NPC.randomInt(10, 90),
        suspicion: setup.NPC.randomInt(10, 90),
        discipline: setup.NPC.randomInt(10, 90),
        aggression: setup.NPC.randomInt(5, 85),
        honesty: setup.NPC.randomInt(10, 90),
        ambition: setup.NPC.randomInt(10, 90),
        jealousy: setup.NPC.randomInt(5, 85)
    };
};

setup.NPC.darkTraitsFromPersonality = function (personality, salt) {
    const traits = [];
    const deterministic = label => setup.RNG.unitFrom(`${String(salt || "npc")}:${label}`);
    const empathy = Number(personality.empathy) || 0;
    const suspicion = Number(personality.suspicion) || 0;
    const aggression = Number(personality.aggression) || 0;
    const ambition = Number(personality.ambition) || 0;
    const honesty = Number(personality.honesty) || 0;

    if (suspicion >= 72 && empathy <= 48 && deterministic("xenophobic") < 0.72) traits.push("xenophobic");
    if (suspicion >= 76 && empathy <= 34 && honesty <= 48 && deterministic("racist") < 0.30) traits.push("racist");
    if (aggression >= 62 && empathy <= 42 && deterministic("abusive") < 0.58) traits.push("abusive");
    if (ambition >= 64 && aggression >= 48 && empathy <= 58 && deterministic("domineering") < 0.56) traits.push("domineering");
    if (aggression >= 76 && empathy <= 25 && deterministic("sadistic") < 0.22) traits.push("sadistic");
    return traits;
};

setup.NPC.traitsFromPersonality = function (personality, salt) {
    const candidates = [];
    const add = (condition, trait) => {
        if (condition && !candidates.includes(trait)) candidates.push(trait);
    };

    add(personality.discipline >= 65, "hardworking");
    add(personality.discipline >= 72, "disciplined");
    add(personality.empathy >= 68, "empathetic");
    add(personality.empathy >= 76, "generous");
    add(personality.courage >= 68, "brave");
    add(personality.courage <= 30, "cowardly");
    add(personality.sociability >= 68, "sociable");
    add(personality.sociability <= 28, "quiet");
    add(personality.suspicion >= 65, "suspicious");
    add(personality.suspicion <= 25, "naive");
    add(personality.empathy >= 72, "kind");
    add(personality.aggression >= 66, "hotTempered");
    add(personality.honesty >= 70, "honest");
    add(personality.honesty <= 30, "secretive");
    add(personality.ambition >= 70, "ambitious");
    add(personality.ambition >= 68 && personality.empathy <= 45, "greedy");
    add(personality.empathy <= 30 && personality.ambition >= 52, "selfish");
    add(personality.jealousy >= 68, "jealous");
    setup.NPC.darkTraitsFromPersonality(personality, salt).forEach(trait => add(true, trait));

    const ordinaryPool = setup.NPC.TRAITS.filter(trait => !setup.NPC.RARE_DARK_TRAITS.includes(trait));
    while (candidates.length < 3) {
        const candidate = setup.NPC.pick(ordinaryPool);
        if (!candidates.includes(candidate)) candidates.push(candidate);
    }

    return setup.NPC.shuffle(candidates).slice(0, setup.NPC.randomInt(2, 4));
};

setup.NPC.ensureDarkTraits = function (person) {
    if (!person || !person.personality) return [];
    person.traits = Array.isArray(person.traits) ? person.traits : [];
    setup.NPC.darkTraitsFromPersonality(person.personality, person.id).forEach(trait => {
        if (!person.traits.includes(trait)) person.traits.push(trait);
    });
    person.prejudices = Array.isArray(person.prejudices) ? person.prejudices : [];
    if (person.traits.includes("xenophobic") && !person.prejudices.includes("outsiders")) person.prejudices.push("outsiders");
    if (person.traits.includes("racist") && !person.prejudices.includes("foreigners")) person.prejudices.push("foreigners");
    return person.traits;
};

setup.NPC.behaviourFromPersonality = function (personality) {
    if (personality.aggression >= 68) {
        return "confrontational";
    }
    if (personality.sociability <= 28) {
        return "reserved";
    }
    if (personality.honesty <= 28 && personality.ambition >= 58) {
        return "manipulative";
    }
    if (personality.empathy >= 68) {
        return "cooperative";
    }
    if (personality.suspicion >= 68) {
        return "guarded";
    }
    return "pragmatic";
};

setup.NPC.createPerson = function (index, age, occupationId, usedNames, preferredFirstName, preferredLastName) {
    const sexRoll = setup.RNG.next("npc-generation");
    // Residents are women or men. The top of the roll, once a third option,
    // now goes to women so the split stays even and the stream unchanged.
    let sex = sexRoll < 0.485 || sexRoll >= 0.985 ? "female" : "male";
    // The resident starts from a face of the portrait bank, which gives the
    // sex and the age (11-npc-portraits.js). Rolled values remain the
    // fallback once the bank has no free face left.
    const portrait = setup.NPCPortraits ? setup.NPCPortraits.forNewResident(index, age, occupationId) : null;
    if (portrait) {
        sex = portrait.entry.sex;
        age = portrait.age;
    }
    const name = setup.NPC.uniqueName(sex, usedNames, preferredFirstName, preferredLastName);
    const personality = setup.NPC.randomPersonality();
    const occupation = setup.NPC.OCCUPATIONS[occupationId] || setup.NPC.OCCUPATIONS.unemployed;
    const shifts = occupation.shifts || [];
    const shift = shifts.length > 0 ? setup.NPC.pick(shifts) : null;

    const person = {
        id: `npc_${String(index + 1).padStart(3, "0")}`,
        firstName: name.firstName,
        lastName: name.lastName,
        age,
        sex,
        isMinor: age < 18,
        romanceEligible: age >= 18,
        sexualContentEligible: age >= 18,
        alive: true,
        occupation: occupationId,
        workLocation: occupation.work,
        shift,
        homeLocation: 10,
        householdId: null,
        familyId: null,
        relationshipStatus: "single",
        partnerId: null,
        deceasedPartnerName: null,
        appearance: setup.NPC.randomAppearance(age),
        personality,
        mental: {
            stability: setup.NPC.randomInt(25, 90),
            resilience: setup.NPC.randomInt(20, 95),
            stressTolerance: setup.NPC.randomInt(15, 90)
        },
        behaviour: setup.NPC.behaviourFromPersonality(personality),
        traits: setup.NPC.traitsFromPersonality(personality, `npc_${String(index + 1).padStart(3, "0")}`),
        prejudices: [],
        socialLinks: [],
        knowledge: {
            name: false,
            occupation: false,
            family: false,
            traits: []
        },
        playerRelation: {
            familiarity: 0,
            affinity: 0,
            trust: 0,
            respect: 0,
            fear: 0
        },
        schedule: {
            breakfast: setup.NPC.pick([360, 390, 420, 450]),
            lunch: setup.NPC.pick([690, 720, 750, 780]),
            dinner: setup.NPC.pick([1050, 1080, 1110, 1140]),
            leisurePreference: setup.NPC.pick([4, 4, 4, 9, 10, 12]),
            squareHabit: setup.NPC.pick(["shopping", "shopping", "listeningGossip", "gossiping"])
        },
        state: {
            currentLocation: 10,
            currentVenue: null,
            activity: "resting",
            mood: "neutral",
            moodChangedAt: 0,
            nextMoodChangeAt: 0,
            moodChangeReason: "initial",
            moodInitialized: false,
            illness: null,
            injury: null,
            grief: 0
        }
    };
    if (portrait) setup.NPCPortraits.apply(person, portrait.entry);
    return person;
};

setup.NPC.getLink = function (person, targetId) {
    return person.socialLinks.find(link => link.targetId === targetId) || null;
};

setup.NPC.ensureLink = function (person, targetId) {
    let link = setup.NPC.getLink(person, targetId);
    if (!link) {
        link = {
            targetId,
            roles: [],
            affinity: 0,
            trust: 0,
            respect: 0
            // Optional neutral dimensions default to zero / false by contract.
        };
        person.socialLinks.push(link);
    }
    return link;
};

setup.NPC.addRole = function (person, targetId, role, values) {
    const link = setup.NPC.ensureLink(person, targetId);
    if (role && !link.roles.includes(role)) {
        link.roles.push(role);
    }
    Object.keys(values || {}).forEach(key => {
        if (key === "secret") {
            if (Boolean(values[key])) link.secret = true;
            else delete link.secret;
        } else if (Object.prototype.hasOwnProperty.call(link, key)
            || setup.NPCState.NEUTRAL_LINK_FIELDS_053.includes(key)) {
            const next = setup.NPC.clamp(values[key], -100, 100);
            if (next === 0 && setup.NPCState.NEUTRAL_LINK_FIELDS_053.includes(key)) {
                delete link[key];
            } else {
                link[key] = next;
            }
        }
    });
    return link;
};

setup.NPC.addMutualRole = function (first, second, firstRole, secondRole, firstValues, secondValues) {
    setup.NPC.addRole(first, second.id, firstRole, firstValues || {});
    setup.NPC.addRole(second, first.id, secondRole || firstRole, secondValues || firstValues || {});
};

setup.NPC.areCloseFamily = function (first, second) {
    if (!first || !second || first.id === second.id) {
        return true;
    }
    const firstLink = setup.NPC.getLink(first, second.id);
    const familyRoles = ["parent", "child", "sibling"];
    if (firstLink && firstLink.roles.some(role => familyRoles.includes(role))) {
        return true;
    }
    return Boolean(first.familyId && first.familyId === second.familyId);
};

setup.NPC.assignSharedSurname = function (person, surname, usedNames) {
    const oldFullName = `${person.firstName} ${person.lastName}`;
    usedNames.delete(oldFullName);
    const replacement = setup.NPC.uniqueName(person.sex, usedNames, person.firstName, surname);
    person.firstName = replacement.firstName;
    person.lastName = replacement.lastName;
};

setup.NPC.createOccupationList = function (adultCount) {
    const list = [];
    Object.keys(setup.NPC.MINIMUM_OCCUPATIONS).forEach(occupationId => {
        const count = setup.NPC.MINIMUM_OCCUPATIONS[occupationId];
        for (let index = 0; index < count; index += 1) {
            list.push(occupationId);
        }
    });
    while (list.length < adultCount) {
        list.push(setup.NPC.pick(setup.NPC.FILL_OCCUPATIONS));
    }
    return setup.NPC.shuffle(list.slice(0, adultCount));
};

setup.NPC.findCompatiblePartner = function (person, candidates) {
    const options = candidates.filter(candidate => (
        candidate.id !== person.id
        && candidate.age >= 18
        && !candidate.partnerId
        && Math.abs(candidate.age - person.age) <= 20
        && !setup.NPC.areCloseFamily(person, candidate)
    ));
    return options.length > 0 ? setup.NPC.pick(options) : null;
};

setup.NPC.createCouples = function (adults, usedNames) {
    const shuffled = setup.NPC.shuffle(adults);
    const desiredPairs = setup.NPC.randomInt(17, 23);
    let pairs = 0;

    for (let index = 0; index < shuffled.length && pairs < desiredPairs; index += 1) {
        const first = shuffled[index];
        if (first.partnerId || setup.RNG.next("npc-generation") < 0.18) {
            continue;
        }
        const second = setup.NPC.findCompatiblePartner(first, shuffled);
        if (!second) {
            continue;
        }

        const married = setup.RNG.next("npc-generation") < 0.68;
        first.relationshipStatus = married ? "married" : "partnered";
        second.relationshipStatus = first.relationshipStatus;
        first.partnerId = second.id;
        second.partnerId = first.id;

        if (married && setup.RNG.next("npc-generation") < 0.72) {
            const sharedSurname = setup.RNG.next("npc-generation") < 0.5 ? first.lastName : second.lastName;
            setup.NPC.assignSharedSurname(first, sharedSurname, usedNames);
            setup.NPC.assignSharedSurname(second, sharedSurname, usedNames);
        }

        const baseLove = setup.NPC.randomInt(30, 88);
        const firstResentment = setup.NPC.randomInt(0, 45);
        const secondResentment = setup.NPC.randomInt(0, 45);
        setup.NPC.addMutualRole(
            first,
            second,
            married ? "spouse" : "partner",
            married ? "spouse" : "partner",
            {
                affinity: setup.NPC.randomInt(20, 85),
                trust: setup.NPC.randomInt(25, 90),
                love: baseLove,
                attraction: setup.NPC.randomInt(15, 80),
                resentment: firstResentment,
                jealousy: setup.NPC.randomInt(0, 55)
            },
            {
                affinity: setup.NPC.randomInt(20, 85),
                trust: setup.NPC.randomInt(25, 90),
                love: setup.NPC.clamp(baseLove + setup.NPC.randomInt(-25, 25), 0, 100),
                attraction: setup.NPC.randomInt(15, 80),
                resentment: secondResentment,
                jealousy: setup.NPC.randomInt(0, 55)
            }
        );
        pairs += 1;
    }
};

setup.NPC.createAdultSiblings = function (adults, usedNames) {
    const available = setup.NPC.shuffle(adults);
    const desired = setup.NPC.randomInt(5, 9);
    let created = 0;

    for (let index = 0; index < available.length && created < desired; index += 1) {
        const first = available[index];
        if (first.socialLinks.some(link => link.roles.includes("sibling"))) {
            continue;
        }
        const options = available.filter(second => (
            second.id !== first.id
            && Math.abs(second.age - first.age) <= 16
            && !setup.NPC.areCloseFamily(first, second)
            && !second.socialLinks.some(link => link.roles.includes("sibling"))
            && first.partnerId !== second.id
        ));
        if (options.length === 0) {
            continue;
        }
        const second = setup.NPC.pick(options);
        const sharedSurname = setup.RNG.next("npc-generation") < 0.82 ? first.lastName : second.lastName;
        setup.NPC.assignSharedSurname(first, sharedSurname, usedNames);
        setup.NPC.assignSharedSurname(second, sharedSurname, usedNames);
        const familyId = `family_adult_${created + 1}`;
        first.familyId = first.familyId || familyId;
        second.familyId = first.familyId;
        setup.NPC.addMutualRole(
            first,
            second,
            "sibling",
            "sibling",
            { affinity: setup.NPC.randomInt(-20, 85), trust: setup.NPC.randomInt(10, 90), jealousy: setup.NPC.randomInt(0, 55) },
            { affinity: setup.NPC.randomInt(-20, 85), trust: setup.NPC.randomInt(10, 90), jealousy: setup.NPC.randomInt(0, 55) }
        );
        created += 1;
    }
};

setup.NPC.assignMinorsToFamilies = function (minors, adults, usedNames) {
    const familyGroups = [];
    const coupledAdults = adults.filter(person => person.partnerId);
    const singleAdults = adults.filter(person => !person.partnerId && person.age >= 28);

    minors.forEach((minor, minorIndex) => {
        let group = null;
        if (familyGroups.length > 0 && setup.RNG.next("npc-generation") < 0.42) {
            const possibleGroups = familyGroups.filter(entry => entry.children.length < 3
                && entry.parents.every(parent => Number(parent.age) >= Number(minor.age) + 18
                    && (parent.socialLinks||[]).filter(link=>(link.roles||[]).includes("parent")).length<4));
            if (possibleGroups.length > 0) {
                group = setup.NPC.pick(possibleGroups);
            }
        }

        if (!group) {
            const useCouple = coupledAdults.length > 0 && setup.RNG.next("npc-generation") < 0.72;
            let parent = null;
            let secondParent = null;

            if (useCouple) {
                const possibleParents = coupledAdults.filter(candidate => candidate.age >= minor.age + 18
                    && (candidate.socialLinks||[]).filter(link=>(link.roles||[]).includes("parent")).length<4);
                if (possibleParents.length > 0) {
                    parent = setup.NPC.pick(possibleParents);
                    secondParent = adults.find(candidate => candidate.id === parent.partnerId) || null;
                    if (secondParent && secondParent.age < minor.age + 18) {
                        secondParent = null;
                    }
                }
            }

            if (!parent) {
                const possibleParents = singleAdults.filter(candidate => candidate.age >= minor.age + 18
                    && (candidate.socialLinks||[]).filter(link=>(link.roles||[]).includes("parent")).length<4);
                parent = possibleParents.length > 0 ? setup.NPC.pick(possibleParents) : null;
            }

            // Unaccompanied minors remain residents; never invent a biological
            // parent who would have been a child at their birth.
            if (!parent) {
                minor.familyId = minor.familyId || `family_unaccompanied_${minorIndex + 1}`;
                return;
            }
            const sharedFamilyId = parent.familyId || (secondParent && secondParent.familyId)
                || `family_minor_${familyGroups.length + 1}`;
            group = {
                id: sharedFamilyId,
                parents: secondParent ? [parent, secondParent] : [parent],
                children: []
            };
            familyGroups.push(group);
        }

        // Never silently create a second family id for an already related parent.
        const established = group.parents.find(p => p.familyId);
        if (established) group.id = established.familyId;
        group.children.push(minor);
        minor.familyId = group.id;
        const surnameParent = setup.NPC.pick(group.parents);
        setup.NPC.assignSharedSurname(minor, surnameParent.lastName, usedNames);

        group.parents.forEach(parent => {
            parent.familyId = group.id;
            setup.NPC.addMutualRole(
                parent,
                minor,
                "parent",
                "child",
                { affinity: setup.NPC.randomInt(45, 95), trust: setup.NPC.randomInt(45, 95), love: setup.NPC.randomInt(55, 100), protectiveness: 80 },
                { affinity: setup.NPC.randomInt(35, 95), trust: setup.NPC.randomInt(35, 95), love: setup.NPC.randomInt(45, 100) }
            );
        });

        group.children.slice(0, -1).forEach(sibling => {
            setup.NPC.addMutualRole(
                sibling,
                minor,
                "sibling",
                "sibling",
                { affinity: setup.NPC.randomInt(-10, 90), trust: setup.NPC.randomInt(10, 90), jealousy: setup.NPC.randomInt(0, 60) },
                { affinity: setup.NPC.randomInt(-10, 90), trust: setup.NPC.randomInt(10, 90), jealousy: setup.NPC.randomInt(0, 60) }
            );
        });

        if (minorIndex === 0) {
            minor.knowledge.name = false;
        }
    });
};

setup.NPC.assignWidows = function (adults, usedNames) {
    const candidates = setup.NPC.shuffle(adults.filter(person => !person.partnerId && person.age >= 35));
    const count = Math.min(candidates.length, setup.NPC.randomInt(5, 8));
    for (let index = 0; index < count; index += 1) {
        const person = candidates[index];
        person.relationshipStatus = "widowed";
        const sex = setup.RNG.next("npc-generation") < 0.5 ? "female" : "male";
        const deceased = setup.NPC.uniqueName(sex, usedNames);
        usedNames.delete(`${deceased.firstName} ${deceased.lastName}`);
        person.deceasedPartnerName = `${deceased.firstName} ${deceased.lastName}`;
    }
};

setup.NPC.assignHouseholds = function (population) {
    let householdCounter = 0;
    const assigned = new Set();

    const createHousehold = members => {
        householdCounter += 1;
        const highestTier = members.reduce((tier, person) => {
            const occupation = setup.NPC.OCCUPATIONS[person.occupation] || setup.NPC.OCCUPATIONS.unemployed;
            return Math.max(tier, occupation.tier || 1);
        }, 1);
        const upperChance = highestTier >= 4 ? 0.72 : (highestTier >= 3 ? 0.31 : 0.06);
        let homeLocation = setup.RNG.next("npc-generation") < upperChance ? 13 : 10;
        // Faces decide the district: an upper-district portrait lives there,
        // lower-district faces do not. The roll above only serves residents
        // created once the portrait bank ran out.
        const faces = members.map(person => setup.NPCPortraits && setup.NPCPortraits.of(person)).filter(Boolean);
        if (faces.length) homeLocation = faces.some(face => face.group === "upper") ? 13 : 10;
        const householdId = `household_${String(householdCounter).padStart(3, "0")}`;
        members.forEach(person => {
            person.householdId = householdId;
            person.homeLocation = homeLocation;
            assigned.add(person.id);
        });
    };

    population.forEach(person => {
        if (assigned.has(person.id)) {
            return;
        }

        const members = [person];
        if (person.partnerId) {
            const partner = population.find(candidate => candidate.id === person.partnerId);
            if (partner && !assigned.has(partner.id)) {
                members.push(partner);
            }
        }

        population.forEach(candidate => {
            if (assigned.has(candidate.id) || members.includes(candidate)) {
                return;
            }
            const link = setup.NPC.getLink(person, candidate.id);
            if (link && (link.roles.includes("child") || link.roles.includes("parent"))) {
                members.push(candidate);
            }
        });

        createHousehold(members);
    });
};
