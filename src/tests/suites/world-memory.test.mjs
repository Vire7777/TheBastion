/* v0.4.0: the world remembers. A deed in a crisis, the drug trade or street
 * work becomes a shared EventLedger record: the people concerned and a few
 * witnesses keep it (NPCMemory, SocialAftermath), come back to it days later
 * and tell their close ones (SocialRipples). */
export function registerWorldMemoryTests(h) {
    const { testAt, assert, setup, resetExpeditionWorld } = h;
    let order = 400001;
    const test = (name, fn) => testAt(order++, `v0.4.0 world memory: ${name}`, fn);
    const WM = () => setup.WorldMemory;
    const fresh = () => {
        resetExpeditionWorld({ day: 12, hour: 10, minute: 0, locationId: 4, inventory: [], money: 40, bastionMapSeen: true });
        setup.WorldState.setMapSeen(true);
        setup.NPC.updateAllLocations();
    };
    const adults = () => setup.NPC.ensurePopulation().filter(p => p && p.alive !== false && Number(p.age) >= 18);
    const echoes = (p, scene) => setup.SocialAftermath.entries(p).filter(e => !scene || e.scene === scene);
    const later = days => setup.WorldState.setClock(setup.WorldState.currentDay() + days, 10, 0);

    test("the person concerned keeps the deed and comes back to it days later", () => {
        fresh();
        const who = adults()[0];
        const record = WM().deed({ scene: "waterGiven", kind: "gratitude", people: [who] });
        assert(record, "a record is written");
        assert.equal(echoes(who, "waterGiven")[0].kind, "gratitude");
        assert(setup.NPCMemory.ensure(who).entries.some(e => e.type === "rememberedGratitude"), "the memory is personal");
        assert.equal(setup.SocialAftermath.opening(who), null, "never in the same moment");
        later(2);
        setup.setLanguage("English");
        const opening = setup.SocialAftermath.opening(who);
        assert(opening && opening.text.includes("the flask given away"), opening && opening.text);
    });

    test("a public deed is seen by adults present, who pass it on", () => {
        fresh();
        const here = setup.NPC.presentAt(setup.WorldState.locationId(), { includePrivate: false })
            .filter(p => p.alive !== false && Number(p.age) >= 18);
        assert(here.length >= 2, "the square should not be empty at ten");
        const record = WM().deed({ scene: "waterYield", kind: "respect", witnesses: 2 });
        assert.equal(record.witnessIds.length, 2);
        record.witnessIds.forEach(id => assert(echoes(setup.NPC.personById(id), "waterYield").length));
        const queued = setup.SocialRipples.ensure().queue.filter(q => q.eventId === record.id);
        assert.equal(queued.length, 2, "both witnesses have something to tell");
    });

    test("a private deed has no onlookers, and leverage is never gossiped", () => {
        fresh();
        const who = adults()[1];
        const record = WM().deed({ scene: "drugCredit", kind: "leverage", people: [who] });
        assert.deepEqual([...record.witnessIds], [String(who.id)]);
        assert.equal(setup.SocialRipples.ensure().queue.filter(q => q.eventId === record.id).length, 0);
        assert.equal(echoes(who, "drugCredit")[0].kind, "leverage");
    });

    test("a crisis choice reaches the person it touched", () => {
        fresh();
        const CC = setup.CityCrises;
        const crisis = CC.start("water", { immediate: true });
        const who = adults()[2];
        setup.Inventory.addItem("waterFlasks", { silent: true, ignoreCapacity: true });
        CC.answer(crisis, "thirsty", "refuse", who);
        assert.equal(echoes(who, "waterRefused")[0].kind, "grudge");
    });

    test("a death the player caused stays with the family", () => {
        fresh();
        const CC = setup.CityCrises;
        const crisis = CC.start("water", { immediate: true });
        const dead = adults().find(p => WM().kin(p).length);
        assert(dead, "someone has family");
        const family = WM().kin(dead);
        crisis.links.push({ kind: "refusedWater", personId: dead.id, name: "", died: true });
        CC.finishCrisis(crisis);
        family.forEach(p => assert.equal(echoes(p, "waterRefusedDeath")[0].kind, "grudge"));
    });

    test("every remembered deed is named in the four languages", () => {
        const scenes = new Set(["names", "waterRefusedDeath", "rondesSentDeath", "drugSqueezed", "drugCredit", "drugGoodWord",
            "drugTheft", "drugIntimate", "drugCollected", "drugHarm", "drugBlackmail", "drugScam", "sexWorkTheft",
            "sexWorkIllness", "sexWorkPartner", "sexWorkFight", "sexWorkGuards"]);
        Object.values(setup.CityCrises.MEMORY).forEach(rules => Object.values(rules).forEach(rule => scenes.add(rule[0])));
        const missing = [];
        for (const language of ["en", "fr", "es", "hu"]) for (const scene of scenes) {
            const text = setup.translations[language]?.[`social.aftermath.scene.${scene}`];
            if (typeof text !== "string" || !text.trim()) missing.push(`${language}:${scene}`);
        }
        assert.equal(missing.join(", "), "");
    });
}
