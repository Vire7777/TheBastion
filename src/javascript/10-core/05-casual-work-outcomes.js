"use strict";
/* Small-job outcome calculation shared by the Workshops and Mycelium Works.
 * It deliberately does not change currencies, employers, reputation, RNG
 * stream or persistence: those remain in the owning district. */
setup.CasualWorkOutcome = setup.CasualWorkOutcome || {};
setup.CasualWorkOutcome.compute = function (jobPay, outcome) {
    let pay = jobPay;
    let standing = 0;
    let relation = { familiarity: 2 };
    let tone = "neutral";
    let completed = false;
    let failed = false;
    if (outcome === "exceptional") {
        pay += 1; standing = 3; tone = "good";
        relation = { familiarity: 3, trust: 2, respect: 2, affinity: 1 };
        completed = true;
    } else if (outcome === "success") {
        standing = 2; tone = "good";
        const relationChance = setup.Difficulty && typeof setup.Difficulty.playerChance === "function"
            ? setup.Difficulty.playerChance(38, { scale: 0.5 })
            : 38;
        relation = setup.Utils.randomInt(1, 100) <= relationChance
            ? { familiarity: 3, trust: 1, respect: 1 }
            : { familiarity: 2 };
        completed = true;
    } else if (outcome === "partial") {
        pay = Math.max(1, pay - 1);
        relation = { familiarity: 2, trust: -1 };
        completed = true;
    } else if (outcome === "failure") {
        pay = Math.max(0, pay - 2); standing = -1; tone = "bad";
        relation = { familiarity: 2, trust: -2, respect: -1 };
        failed = true;
    } else {
        pay = 0; standing = -2; tone = "bad";
        relation = { familiarity: 3, affinity: -2, trust: -3, respect: -2 };
        failed = true;
    }
    return { pay, standing, relation, tone, completed, failed,
        reputation: ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[outcome] || 0 };
};
