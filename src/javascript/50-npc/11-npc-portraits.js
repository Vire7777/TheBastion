"use strict";
/*
 * SOUPIR: The Bastion
 * One portrait per resident.
 *
 * A new resident starts from a portrait of the bank (07-npc-portrait-bank.js).
 * The portrait gives the sex, the age and the visible appearance (skin, eyes,
 * hair colour and length, facial mark). Everything else (name, occupation,
 * personality, skills, height, build) is still rolled.
 *
 *  - createPerson takes a free portrait of the right age group, close to the
 *    age the trade would have rolled, and adopts its sex and age.
 *  - An adult takes an upper-district face with the odds the trade had of
 *    living there; a household with such a face lives in the upper district.
 *  - Saves made before the bank keep their residents: each gets a free
 *    portrait of the same sex and a close age, and its visible appearance.
 *
 * Portraits are never shared between two living residents. While the bank is
 * smaller than the population, the residents left over keep their random
 * appearance and the blank silhouette.
 */
setup.NPCPortraits = (() => {
    const P = {};
    const FACE_MARKS = new Set(["burnScar", "crookedNose", "facialScar", "acidScars", "damagedEar", "birthmark"]);
    const STAMP_KEY = "npcPortraitStamp";
    let index = null;
    let indexedBank = null;

    // Faces handed out during the current generation, with how often each was
    // given (a face is reused once the bank has none left).
    P.reserved = new Map();
    const reserve = id => P.reserved.set(id, (P.reserved.get(id) || 0) + 1);
    let freshWorld = false;
    /* A new world is being generated: only the faces handed out since then
       count as taken, not those of the population still saved in memory. */
    P.beginWorld = () => { P.reserved.clear(); freshWorld = true; };
    P.bank = () => (Array.isArray(setup.NPCPortraitBank) ? setup.NPCPortraitBank : []);
    P.byId = id => {
        if (indexedBank !== P.bank()) {
            indexedBank = P.bank();
            index = new Map(indexedBank.map(entry => [entry.id, entry]));
        }
        return index.get(id) || null;
    };
    P.of = person => (person && person.portraitId ? P.byId(person.portraitId) : null);
    P.url = person => {
        const entry = P.of(person);
        return entry ? entry.file : null;
    };
    P.groupFor = (age, homeLocation) => {
        const years = Number(age);
        if (years < 13) return "child";
        if (years < 18) return "teen";
        return Number(homeLocation) === 13 ? "upper" : "lower";
    };

    const seed = () => {
        try { return setup.RNG.ensure().seed; } catch (error) { return "bastion"; }
    };
    const living = () => {
        if (freshWorld) return [];
        try { return setup.NPCState.population().filter(person => person && person.alive !== false); }
        catch (error) { return []; }
    };
    const takenBy = people => {
        const taken = new Set(P.reserved.keys());
        people.forEach(person => { if (person && person.portraitId) taken.add(person.portraitId); });
        return taken;
    };
    // How many living residents (and faces handed out now) wear each portrait.
    const usesBy = people => {
        const uses = new Map(P.reserved);
        people.forEach(person => {
            if (person && person.portraitId) uses.set(person.portraitId, (uses.get(person.portraitId) || 0) + 1);
        });
        return uses;
    };

    /* Deterministic for a given world seed: the same game always gives the
       same faces. The jitter keeps the closest-age portrait from always
       winning, so a bank with several 40-year-olds uses all of them. */
    /* With "uses", every face of the group may be chosen again: the least worn
       first, so a reused face stays as rare as the bank allows. */
    P.choose = function ({ group, sex = null, target, range = null, salt, taken, uses = null }) {
        const pool = P.bank().filter(entry => entry.group === group && (uses || !taken.has(entry.id)) && (!sex || entry.sex === sex)
            && (!range || (entry.age >= range[0] && entry.age <= range[1])));
        if (!pool.length) return null;
        const world = seed();
        let best = null;
        let bestScore = Infinity;
        pool.forEach(entry => {
            const jitter = setup.RNG.unitFrom(`${world}:portrait:${salt}:${entry.id}`) * 6;
            const score = Math.abs(entry.age - Number(target)) + jitter + (uses ? (uses.get(entry.id) || 0) * 1000 : 0);
            if (score < bestScore) { best = entry; bestScore = score; }
        });
        return best;
    };

    /* Visible appearance comes from the portrait. A field the catalogue does
       not state keeps its rolled value. A rolled facial mark the portrait does
       not show is dropped; marks hidden by clothes (finger, limp, tattoo) stay. */
    P.apply = function (person, entry) {
        person.portraitId = entry.id;
        person.appearance = person.appearance && typeof person.appearance === "object" ? person.appearance : {};
        for (const [field, value] of Object.entries(entry.appearance)) {
            if (value !== null && value !== undefined) person.appearance[field] = value;
        }
        if (!entry.appearance.distinguishingFeature && FACE_MARKS.has(person.appearance.distinguishingFeature)) {
            person.appearance.distinguishingFeature = "none";
        }
        return person;
    };

    P.tolerance = group => (group === "child" || group === "teen" ? 3 : 12);
    /* The ages a new resident may take from a portrait: close to the age the
       caller planned (families plan parents around their children's ages),
       inside the group and the limits of the trade. */
    P.ageRange = (occupationId, age) => {
        const years = Number(age);
        if (years < 13) return [Math.max(0, years - 3), Math.min(12, years + 3)];
        if (years < 18) return [Math.max(13, years - 2), Math.min(17, years + 2)];
        const definition = (setup.NPC.OCCUPATIONS || {})[occupationId] || {};
        return [Math.max(18, Number(definition.minAge) || 18, years - 10), Math.min(90, Number(definition.maxAge) || 90, years + 10)];
    };
    /* Every age the job allows (and the group of the face). Families are
       formed from the actual ages afterwards, so a free face anywhere in
       these bounds is used before any face is given twice. */
    P.ageBounds = (occupationId, age) => {
        const years = Number(age);
        if (years < 13) return [0, 12];
        if (years < 18) return [13, 17];
        const definition = (setup.NPC.OCCUPATIONS || {})[occupationId] || {};
        return [Math.max(18, Number(definition.minAge) || 18), Math.min(90, Number(definition.maxAge) || 90)];
    };
    /* Same odds the households used to draw for the upper district. */
    P.upperChance = occupationId => {
        const tier = Number(((setup.NPC.OCCUPATIONS || {})[occupationId] || {}).tier) || 1;
        return tier >= 4 ? 0.72 : (tier >= 3 ? 0.31 : 0.06);
    };

    /* Called by createPerson before the name is drawn: a free portrait of the
       right age group gives the resident's sex and age. Adults draw an upper-
       district face with the odds of their trade. Returns null when the bank
       has no free face left; the resident is then rolled as before. */
    /* A caller that must keep an age gap (a parent arriving with children)
       sets a limit for the next residents: their face is chosen inside it. */
    P.ageLimit = null;
    P.withAgeLimit = function (limit, create) {
        const previous = P.ageLimit;
        P.ageLimit = limit;
        try { return create(); } finally { P.ageLimit = previous; }
    };
    P.forNewResident = function (serial, rolledAge, occupationId) {
        const within = window => {
            if (!P.ageLimit) return window;
            const low = Math.max(window[0], P.ageLimit[0]), high = Math.min(window[1], P.ageLimit[1]);
            return low <= high ? [low, high] : [P.ageLimit[0], P.ageLimit[1]];
        };
        const range = within(P.ageRange(occupationId, rolledAge));
        const bounds = within(P.ageBounds(occupationId, rolledAge));
        const taken = takenBy(living());
        const salt = `new:${serial}`;
        let groups;
        if (Number(rolledAge) < 13) groups = ["child"];
        else if (Number(rolledAge) < 18) groups = ["teen"];
        else {
            const upper = setup.RNG.unitFrom(`${seed()}:portrait-upper:${serial}`) < P.upperChance(occupationId);
            groups = upper ? ["upper", "lower"] : ["lower", "upper"];
        }
        for (const group of groups) {
            const entry = P.choose({ group, target: rolledAge, range, salt, taken });
            if (!entry) continue;
            reserve(entry.id);
            return { entry, age: entry.age };
        }
        // No free face near the planned age: any free face the job allows.
        for (const group of groups) {
            const entry = P.choose({ group, target: rolledAge, range: bounds, salt, taken });
            if (!entry) continue;
            reserve(entry.id);
            return { entry, age: entry.age };
        }
        // The bank is used up: the face is shared with another resident until
        // more portraits arrive.
        const uses = usesBy(living());
        for (const group of groups) {
            // Still within the age window: families keep their age gaps.
            const entry = P.choose({ group, target: rolledAge, range, salt, taken, uses });
            if (!entry) continue;
            reserve(entry.id);
            return { entry, age: entry.age };
        }
        return null;
    };

    /* Residents without a face (saves made before the bank, or residents
       created once the bank ran out) get a free portrait of their sex, close
       to their age, from the group their age and district call for. Their sex,
       age and job stay; only the visible appearance follows the portrait. */
    P.reconcile = function (population) {
        const people = (population || []).filter(person => person && person.alive !== false && person.appearance);
        const taken = takenBy(people);
        const release = person => { taken.delete(person.portraitId); delete person.portraitId; };
        people.forEach(person => {
            if (person.portraitId && !P.of(person)) release(person);
        });
        let changed = 0;
        people.forEach(person => {
            if (person.portraitId) return;
            const group = P.groupFor(person.age, person.homeLocation);
            const tolerance = P.tolerance(group);
            const age = Number(person.age);
            const fit = { group, sex: person.sex, target: age, range: [age - tolerance, age + tolerance], salt: `fit:${person.id}`, taken };
            const entry = P.choose(fit) || P.choose({ ...fit, uses: usesBy(people) }) || P.choose({ ...fit, range: null, uses: usesBy(people) });
            if (!entry) return;
            taken.add(entry.id);
            P.apply(person, entry);
            changed += 1;
        });
        P.reserved.clear();
        freshWorld = false;
        return changed;
    };

    P.ensure = function (population) {
        if (!Array.isArray(population) || !P.bank().length) return 0;
        const stamp = `${P.bank().length}:${population.length}`;
        let current = null;
        try { current = setup.NPCState.get(STAMP_KEY, null); } catch (error) { current = null; }
        if (current === stamp) return 0;
        const changed = P.reconcile(population);
        try { setup.NPCState.set(STAMP_KEY, stamp); } catch (error) { /* population not saved yet */ }
        return changed;
    };

    return P;
})();

{
    const previousEnsure = setup.Extensions.current("NPC.ensurePopulation");
    setup.Extensions.wrap("NPC.ensurePopulation", "npc.portraits", function (...args) {
        const population = previousEnsure.apply(this, args);
        setup.NPC.settleBinarySex(population);
        setup.NPCPortraits.ensure(population);
        return population;
    });
}
