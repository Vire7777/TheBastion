"use strict";

/* A person's emotional importance is not their approval rating. This small,
 * reusable model measures affection, grievance and the footprint of a real
 * relationship independently. It never invents an off-screen interaction.
 * Only the surviving resident can have a reaction after a Burner selection.
 * Selection is a stable, seed-keyed draw: no world RNG or new NPCs. */
setup.RelationshipImprint = setup.RelationshipImprint || {};
(() => {
    const R = setup.RelationshipImprint;
    const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Number(v) || 0));
    const score = (link, key) => clamp(link?.[key], -100, 100);
    R.MODES = Object.freeze(["missing", "relieved", "conflicted", "unfinished", "distant"]);
    R.snapshot = function (survivor, missing, episodes = [], atDay = 1) {
        const a = Array.isArray(survivor?.socialLinks) ? setup.NPC.getLink(survivor, missing.id) || {} : {};
        const b = Array.isArray(missing?.socialLinks) ? setup.NPC.getLink(missing, survivor.id) || {} : {};
        const roles = [...new Set([...(a.roles || []), ...(b.roles || [])])];
        const pair = episodes.filter(e => e && [e.actorId, e.targetId].includes(survivor.id)
            && [e.actorId, e.targetId].includes(missing.id)
            && e.actorId !== e.targetId && Number(e.day) <= atDay
            && atDay - Number(e.day) <= 150);
        const encounters = Math.min(10, pair.length);
        const affection = clamp((Math.max(0, score(a, "affinity")) + Math.max(0, score(a, "trust")) * .35
            + Math.max(0, score(b, "affinity")) * .30) * .75
            + (roles.some(r => ["friend", "bestFriend", "sibling", "spouse", "partner", "missingPartner", "parent", "child"].includes(r)) ? 28 : 0));
        const grievance = clamp(Math.max(0, score(a, "resentment")) * .75
            + Math.max(0, score(a, "fear")) * .22
            + Math.max(0, -score(a, "affinity")) * .40
            + Math.max(0, score(b, "resentment")) * .15
            + (roles.some(r => ["enemy", "rival", "bully", "jealousOf"].includes(r)) ? 18 : 0));
        const roleStrength = roles.some(r => ["bestFriend", "friend", "enemy", "rival", "sibling", "spouse", "partner", "missingPartner", "parent", "child", "guardian", "ward"].includes(r)) ? 22
            : roles.length ? 8 : 0;
        const familiarity = Math.max(0, score(a, "familiarity"), score(b, "familiarity"));
        const importance = clamp(7 + 13 * encounters + roleStrength + familiarity * .20
            + Math.max(affection, grievance) * .38
            + Math.min(affection, grievance) * .10);
        const empathy = clamp(survivor.personality?.empathy ?? 50);
        const aggression = clamp(survivor.personality?.aggression ?? 50);
        // Stored facts are small, numeric, and fixed at the disappearance.
        // Later changes to the relationship cannot rewrite an old testimony.
        return { affection: Math.round(affection), grievance: Math.round(grievance),
            importance: Math.round(importance), encounters, empathy, aggression };
    };
    R.weights = function (p, prior = "") {
        const warm = clamp(p.affection), bitter = clamp(p.grievance);
        const importance = clamp(p.importance), empathy = clamp(p.empathy), aggression = clamp(p.aggression);
        const w = {
            missing: .22 + warm * .017 + importance * .010 + bitter * .003,
            relieved: .12 + bitter * .015 + aggression * .003 + (100 - warm) * .002,
            conflicted: .16 + bitter * .011 + importance * .012 + Math.min(warm, bitter) * .009,
            unfinished: .12 + importance * .011 + empathy * .006 + bitter * .005,
            distant: .16 + (100 - importance) * .021 + (100 - Math.max(warm, bitter)) * .007
        };
        if (prior) {
            // A first reaction may persist. Rivalry can also turn relief into
            // unexpected absence; no mandatory redemption or grief arc.
            if (w[prior] !== undefined) w[prior] *= 1.8;
            if (prior === "relieved" && importance >= 55) {
                w.conflicted *= 1.75;
                w.missing *= 1.25;
            }
            if (prior === "missing" && bitter >= 40) w.conflicted *= 1.4;
            if (prior === "distant" && importance >= 40) w.unfinished *= 1.25;
        }
        return w;
    };
    R.choose = function (profile, draw, previous = "") {
        const w = R.weights(profile, previous);
        const total = R.MODES.reduce((n, m) => n + w[m], 0);
        let threshold = clamp(draw, 0, 1) * total;
        for (const mode of R.MODES) {
            threshold -= w[mode];
            if (threshold < 0) return mode;
        }
        return R.MODES[R.MODES.length - 1];
    };
})();
