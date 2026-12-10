"use strict";

/* NPC relationship and social-graph seeding. */
setup.NPC.randomPair = function (population, predicate) {
    const first = setup.NPC.pick(population);
    const options = population.filter(second => second.id !== first.id && (!predicate || predicate(first, second)));
    if (options.length === 0) {
        return null;
    }
    return [first, setup.NPC.pick(options)];
};

setup.NPC.addCoworkersAndNeighbours = function (population) {
    population.forEach(person => {
        const coworkers = population.filter(candidate => (
            candidate.id !== person.id
            && person.workLocation
            && candidate.workLocation === person.workLocation
        ));
        setup.NPC.shuffle(coworkers).slice(0, setup.NPC.randomInt(1, 3)).forEach(coworker => {
            setup.NPC.addMutualRole(
                person,
                coworker,
                "coworker",
                "coworker",
                { affinity: setup.NPC.randomInt(-15, 55), respect: setup.NPC.randomInt(5, 75) },
                { affinity: setup.NPC.randomInt(-15, 55), respect: setup.NPC.randomInt(5, 75) }
            );
        });

        const neighbours = population.filter(candidate => (
            candidate.id !== person.id
            && candidate.homeLocation === person.homeLocation
            && candidate.householdId !== person.householdId
        ));
        setup.NPC.shuffle(neighbours).slice(0, setup.NPC.randomInt(0, 2)).forEach(neighbour => {
            setup.NPC.addMutualRole(
                person,
                neighbour,
                "neighbour",
                "neighbour",
                { affinity: setup.NPC.randomInt(-20, 55), trust: setup.NPC.randomInt(0, 55) },
                { affinity: setup.NPC.randomInt(-20, 55), trust: setup.NPC.randomInt(0, 55) }
            );
        });
    });
};

setup.NPC.addFriendships = function (population) {
    const targetPairs = setup.NPC.randomInt(85, 120);
    let created = 0;
    let attempts = 0;

    while (created < targetPairs && attempts < targetPairs * 20) {
        attempts += 1;
        const pair = setup.NPC.randomPair(population, (first, second) => (
            !setup.NPC.areCloseFamily(first, second)
            && !setup.NPC.getLink(first, second.id)?.roles.includes("friend")
            && (
                (!first.isMinor && !second.isMinor)
                || (first.isMinor && second.isMinor && Math.abs(first.age - second.age) <= 4)
            )
        ));
        if (!pair) {
            continue;
        }
        const [first, second] = pair;
        const affinity = setup.NPC.randomInt(35, 90);
        setup.NPC.addMutualRole(
            first,
            second,
            affinity >= 76 ? "bestFriend" : "friend",
            affinity >= 76 ? "bestFriend" : "friend",
            { affinity, trust: setup.NPC.randomInt(35, 92), respect: setup.NPC.randomInt(20, 85) },
            { affinity: setup.NPC.clamp(affinity + setup.NPC.randomInt(-18, 18), -100, 100), trust: setup.NPC.randomInt(35, 92), respect: setup.NPC.randomInt(20, 85) }
        );
        created += 1;
    }
};

setup.NPC.addRivalriesAndHatred = function (population) {
    const adults = population.filter(person => person.age >= 18);
    const rivalPairs = setup.NPC.randomInt(16, 24);
    const enemyPairs = setup.NPC.randomInt(8, 14);

    for (let index = 0; index < rivalPairs; index += 1) {
        const pair = setup.NPC.randomPair(adults, (first, second) => !setup.NPC.areCloseFamily(first, second));
        if (!pair) {
            continue;
        }
        const [first, second] = pair;
        setup.NPC.addMutualRole(
            first,
            second,
            "rival",
            "rival",
            { affinity: setup.NPC.randomInt(-55, 10), resentment: setup.NPC.randomInt(25, 75), jealousy: setup.NPC.randomInt(10, 70) },
            { affinity: setup.NPC.randomInt(-55, 10), resentment: setup.NPC.randomInt(25, 75), jealousy: setup.NPC.randomInt(10, 70) }
        );
    }

    for (let index = 0; index < enemyPairs; index += 1) {
        const pair = setup.NPC.randomPair(adults, (first, second) => !setup.NPC.areCloseFamily(first, second));
        if (!pair) {
            continue;
        }
        const [first, second] = pair;
        setup.NPC.addMutualRole(
            first,
            second,
            "enemy",
            "enemy",
            { affinity: setup.NPC.randomInt(-100, -55), resentment: setup.NPC.randomInt(65, 100), fear: setup.NPC.randomInt(0, 45) },
            { affinity: setup.NPC.randomInt(-100, -55), resentment: setup.NPC.randomInt(65, 100), fear: setup.NPC.randomInt(0, 45) }
        );
    }
};

setup.NPC.addAdultRomanticLinks = function (population) {
    const adults = population.filter(person => person.age >= 18 && person.romanceEligible);
    const validPair = (first, second) => (
        !setup.NPC.areCloseFamily(first, second)
        && first.id !== second.id
    );

    const loverPairs = setup.NPC.randomInt(7, 11);
    for (let index = 0; index < loverPairs; index += 1) {
        const pair = setup.NPC.randomPair(adults, validPair);
        if (!pair) {
            continue;
        }
        const [first, second] = pair;
        const secret = Boolean(first.partnerId || second.partnerId || setup.RNG.next("npc-generation") < 0.45);
        setup.NPC.addMutualRole(
            first,
            second,
            "lover",
            "lover",
            { affinity: setup.NPC.randomInt(25, 85), attraction: setup.NPC.randomInt(65, 100), love: setup.NPC.randomInt(10, 85), jealousy: setup.NPC.randomInt(5, 70), secret },
            { affinity: setup.NPC.randomInt(15, 85), attraction: setup.NPC.randomInt(65, 100), love: setup.NPC.randomInt(5, 85), jealousy: setup.NPC.randomInt(5, 70), secret }
        );
    }

    const oneSidedLove = setup.NPC.randomInt(8, 13);
    for (let index = 0; index < oneSidedLove; index += 1) {
        const pair = setup.NPC.randomPair(adults, validPair);
        if (!pair) {
            continue;
        }
        const [first, second] = pair;
        setup.NPC.addRole(first, second.id, "inLove", {
            affinity: setup.NPC.randomInt(45, 90),
            attraction: setup.NPC.randomInt(35, 95),
            love: setup.NPC.randomInt(65, 100),
            jealousy: setup.NPC.randomInt(10, 80),
            secret: setup.RNG.next("npc-generation") < 0.76
        });
        setup.NPC.addRole(second, first.id, "acquaintance", {
            affinity: setup.NPC.randomInt(-15, 55),
            trust: setup.NPC.randomInt(0, 55)
        });
    }

    adults.forEach(person => {
        if (!person.partnerId) {
            return;
        }
        const partner = population.find(candidate => candidate.id === person.partnerId);
        if (!partner) {
            return;
        }
        const partnerLover = partner.socialLinks.find(link => link.roles.includes("lover") && link.targetId !== person.id);
        if (partnerLover && setup.RNG.next("npc-generation") < 0.45) {
            const rival = population.find(candidate => candidate.id === partnerLover.targetId);
            if (rival && !setup.NPC.areCloseFamily(person, rival)) {
                setup.NPC.addRole(person, rival.id, "jealousOf", {
                    affinity: setup.NPC.randomInt(-75, -15),
                    jealousy: setup.NPC.randomInt(55, 100),
                    resentment: setup.NPC.randomInt(25, 85),
                    secret: true
                });
            }
        }
    });
};
