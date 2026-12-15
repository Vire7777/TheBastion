/* v0.3.94: one portrait per resident. The portrait decides sex, age, the
   district and the visible appearance. A face is shared only once every face
   of its group is worn, until the bank grows. */
export function registerNpcPortraitTests(h) {
    const { testAt, assert, setup, reset } = h;
    let serial = 0;
    const test = (name, fn) => testAt(91200 + (++serial), `npc portraits: ${name}`, fn);
    const start = () => {
        reset({ day: 1, hour: 8, minute: 0, locationId: 10, location: "lowerDistrict" });
        return setup.NPC.ensurePopulation();
    };
    const visible = ["skinTone", "eyeColor", "hairColor", "hairLength"];

    test("a new game gives faces from the bank, matching sex, age and appearance", () => {
        const population = start();
        const bank = setup.NPCPortraitBank;
        const faces = population.filter(person => person.portraitId);
        assert(faces.length >= population.length - 6, `only ${faces.length} faces for ${population.length} residents`);
        const ids = faces.filter(person => person.alive !== false).map(person => person.portraitId);
        const worn = new Set(ids);
        // A face is shared only once every face of its group is worn.
        for (const id of worn) {
            if (ids.filter(other => other === id).length < 2) continue;
            const group = setup.NPCPortraits.byId(id).group;
            const free = bank.find(entry => entry.group === group && !worn.has(entry.id));
            assert(!free, `${id} is shared while ${free?.id} is still free`);
        }
        if (bank.length >= population.length) assert.equal(worn.size, ids.length, "no portrait is shared");
        for (const person of faces) {
            const entry = setup.NPCPortraits.byId(person.portraitId);
            assert(entry, `${person.id} has an unknown portrait`);
            assert.equal(person.sex, entry.sex, `${person.id} sex follows the portrait`);
            if (entry.group === "upper") assert.equal(Number(person.homeLocation), 13, `${person.id} upper face lives upstairs`);
            if (entry.group === "child") assert(Number(person.age) < 13, `${person.id} child face`);
            if (entry.group === "teen") assert(Number(person.age) >= 13 && Number(person.age) < 18, `${person.id} teen face`);
            if (Number(person.age) >= 18) assert(["lower", "upper"].includes(entry.group), `${person.id} adult face`);
            assert.equal(Number(person.age), entry.age, `${person.id} takes the portrait's age`);
            for (const field of visible) {
                if (entry.appearance[field]) assert.equal(person.appearance[field], entry.appearance[field], `${person.id} ${field}`);
            }
        }
    });

    test("the same world seed always gives the same faces", () => {
        const first = start().map(person => `${person.id}:${person.portraitId || "-"}`).join(",");
        const seed = setup.RNG.ensure().seed;
        reset({ day: 1, hour: 8, minute: 0, locationId: 10, location: "lowerDistrict" });
        setup.RNG.ensure().seed = seed;
        setup.RNG.ensure().counters = {};
        const second = setup.NPC.ensurePopulation().map(person => `${person.id}:${person.portraitId || "-"}`).join(",");
        assert.equal(second, first);
    });

    test("an older save gets faces that fit each resident, without changing who they are", () => {
        const population = start();
        population.forEach(person => { delete person.portraitId; });
        setup.NPCState.set("npcPortraitStamp", null);
        const before = population.map(person => `${person.id}:${person.sex}:${person.age}:${person.occupation}`).join(",");
        setup.NPC.ensurePopulation();
        const after = population.map(person => `${person.id}:${person.sex}:${person.age}:${person.occupation}`).join(",");
        assert.equal(after, before, "sex, age and job are untouched");
        const faces = population.filter(person => person.portraitId);
        assert(faces.length > 20, `${faces.length} faces after migration`);
        for (const person of faces) {
            const entry = setup.NPCPortraits.byId(person.portraitId);
            assert.equal(entry.sex, person.sex);
            if (entry.appearance.hairColor) assert.equal(person.appearance.hairColor, entry.appearance.hairColor);
        }
    });

    test("upper-district households are the ones with an upper-district face", () => {
        const population = start();
        // The parrain moves upstairs on his own (see the next test).
        const upstairs = population.filter(person => Number(person.homeLocation) === 13 && !person.state?.underworldResidence074);
        for (const person of upstairs) {
            const household = population.filter(other => other.householdId === person.householdId);
            const faces = household.map(other => setup.NPCPortraits.of(other)).filter(Boolean);
            if (faces.length) assert(faces.some(face => face.group === "upper"), `${person.householdId} lives upstairs without an upper face`);
        }
        assert(population.some(person => setup.NPCPortraits.of(person)?.group === "upper"), "some upper faces are used");
    });

    test("the parrain is drawn from the upper-district faces", () => {
        start();
        const boss = setup.UnderworldCareer.boss();
        assert(boss, "a boss exists");
        const face = setup.NPCPortraits.of(boss);
        assert.equal(face?.group, "upper", "his face comes from the upper-district bank");
        assert.equal(boss.sex, face.sex);
        assert.equal(Number(boss.age), face.age, "his portrait gives his age");
        assert(setup.UnderworldCareer.CRIMINAL.includes(boss.occupation), "he works in the underworld");
        if (!boss.state?.underworldResidence074) setup.UnderworldVenues.ensureBossResidence(boss);
        assert.equal(Number(boss.homeLocation), 13);
        assert.equal(setup.NPCPortraits.of(boss), face, "moving upstairs does not change his face");
    });

    test("once the bank is used up, the least worn face is given again", () => {
        start();
        const P = setup.NPCPortraits;
        const group = "teen";
        const entries = setup.NPCPortraitBank.filter(entry => entry.group === group);
        const taken = new Set(entries.map(entry => entry.id));
        const uses = new Map(entries.map((entry, i) => [entry.id, i === 0 ? 1 : 3]));
        const chosen = P.choose({ group, target: entries[5].age, salt: "reuse", taken, uses });
        assert.equal(chosen.id, entries[0].id);
        assert.equal(P.choose({ group, target: 15, salt: "reuse", taken }), null, "no free face without reuse");
    });

    test("residents are women or men, including those of older saves", () => {
        const population = start();
        assert(population.every(person => person.sex === "female" || person.sex === "male"), "new worlds");
        assert(setup.NPCPortraitBank.every(entry => entry.sex === "female" || entry.sex === "male"), "portrait bank");
        // Residents of a save made before the bank: no face yet.
        const faceless = population.find(person => Number(person.age) >= 18);
        const named = population.find(person => person !== faceless && Number(person.age) >= 18
            && setup.NPC.FIRST_NAMES.male.includes(person.firstName));
        delete faceless.portraitId;
        if (named) delete named.portraitId;
        setup.NPCState.set("npcPortraitStamp", null);
        faceless.sex = "nonbinary";
        if (named) named.sex = "nonbinary";
        setup.NPC.ensurePopulation();
        assert(["female", "male"].includes(faceless.sex));
        if (named) assert.equal(named.sex, "male", "a man's first name settles the sex");
    });

    test("a portrait never shows a facial scar it does not have", () => {
        const person = { appearance: { distinguishingFeature: "facialScar", hairColor: "blond" } };
        const plain = setup.NPCPortraitBank.find(entry => !entry.appearance.distinguishingFeature && entry.appearance.hairColor);
        setup.NPCPortraits.apply(person, plain);
        assert.equal(person.appearance.distinguishingFeature, "none");
        assert.equal(person.appearance.hairColor, plain.appearance.hairColor);
        const limp = { appearance: { distinguishingFeature: "limp" } };
        setup.NPCPortraits.apply(limp, plain);
        assert.equal(limp.appearance.distinguishingFeature, "limp", "hidden marks stay");
    });

    test("the people list and the conversation show the face", () => {
        const population = start();
        const person = population.find(entry => entry.portraitId);
        const image = setup.PilotUI.residentPortrait(person, "conversation-person-portrait");
        assert(image, "a portrait image is built");
        assert.equal(image.src.endsWith(setup.NPCPortraits.byId(person.portraitId).file), true);
        const nobody = population.find(entry => !entry.portraitId) || { id: "x" };
        assert.equal(setup.PilotUI.residentPortrait(nobody, "x"), null);
    });
}
