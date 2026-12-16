/* v0.3.94: drug predation. Dealers exploit a hooked player; a dealing
 * player can exploit hooked clients, and it comes back on them. */
export function registerDrugPredationTests(h) {
    const { testAt, assert, setup, resetExpeditionWorld } = h;
    let order = 600394;
    const test = (name, fn) => testAt(order++, `v394 drug predation: ${name}`, fn);
    const flask = "myceliumWaterFlask";
    const DP = () => setup.DrugPredation;

    const fresh = (inventory = [], money = 60) => {
        resetExpeditionWorld({ day: 8, hour: 14, minute: 0, locationId: 10, inventory, money, bastionMapSeen: false });
        inventory.forEach(id => { if (id === flask) setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "streetDealers" }); });
    };
    const adults = () => setup.NPC.ensurePopulation().filter(p => p && p.alive !== false && setup.Utils.isAdult(p)
        && setup.Drugs.ensureNPCProfile(p).eligible && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(p)));
    const dealer = () => {
        const who = adults().find(p => setup.Clandestine.supplierNetworks(p).length) || adults()[0];
        const profile = setup.Drugs.ensureNPCProfile(who);
        if (!profile.supplyNetworks.length) profile.supplyNetworks = ["streetDealers"];
        setup.Clandestine.discoverNetwork(setup.Clandestine.primaryNetwork(who), "test", who);
        return who;
    };
    const hookPlayer = level => { setup.Drugs.substanceState().dependence = level; };
    const addict = (craving = true) => {
        const who = adults().find(p => !setup.Clandestine.supplierNetworks(p).length) || adults()[1];
        const profile = setup.Drugs.ensureNPCProfile(who);
        profile.dependence = 80; profile.use = "dependent";
        setup.NPCEconomy.profile(who).wallet = 40;
        if (craving) {
            const old = setup.Drugs.npcCraving;
            setup.Drugs.npcCraving = p => (p && p.id === who.id ? 95 : old(p));
            return { who, restore: () => { setup.Drugs.npcCraving = old; } };
        }
        return { who, restore: () => {} };
    };

    test("a hooked player pays more to the same dealer", () => {
        fresh();
        const who = dealer();
        const net = setup.Clandestine.primaryNetwork(who);
        hookPlayer(0);
        const clean = setup.Clandestine.price(who, net, "clean");
        hookPlayer(80);
        const hooked = setup.Clandestine.price(who, net, "clean");
        assert.ok(hooked > clean, `hooked price ${hooked} should exceed ${clean}`);
    });

    test("dealers offer favours only to a hooked player, once a day", () => {
        fresh();
        const who = dealer();
        const stock = setup.Clandestine.availableStock;
        setup.Clandestine.availableStock = () => 3;
        try {
            hookPlayer(0);
            assert.equal(DP().canAskDealerFavour(who), false);
            hookPlayer(70);
            assert.equal(DP().canAskDealerFavour(who), true);
            const asked = DP().askDealerFavour(who);
            assert.equal(asked.mode, "drugPredationFavour");
            assert.ok(DP().FAVOUR_KINDS.includes(asked.favour.kind));
            assert.equal(DP().canAskDealerFavour(who), false, "a second favour the same day is refused");
        } finally { setup.Clandestine.availableStock = stock; }
    });

    test("an accepted favour pays in a flask and makes the next demand more personal", () => {
        fresh();
        const who = dealer();
        hookPlayer(70);
        const before = setup.Drugs.inventoryDoseCount();
        DP().acceptDealerFavour(who, "stash");
        assert.equal(setup.Drugs.inventoryDoseCount(), before + 1);
        assert.ok(DP().ensure().stash, "the stash is now at home");
        DP().ensure().stash = null;
        DP().acceptDealerFavour(who, "intimate");
        assert.equal(DP().ensure().owned, 2);
        assert.ok(["courier", "collect", "intimate"].includes(DP().favourFor(who)));
    });

    test("a desperate client can be squeezed of everything, and remembers it", () => {
        fresh([flask, flask]);
        const { who, restore } = addict();
        try {
            assert.equal(DP().canExploit(who), true);
            const money = setup.Economy.tokens();
            const result = DP().exploit(who, "squeeze");
            assert.match(result.text, /\d/);
            assert.ok(setup.Economy.tokens() > money);
            assert.equal(setup.Drugs.inventoryDoseCount(), 1);
            assert.ok(DP().client(who).resentment >= 12);
            assert.ok(setup.SocialAftermath.entries(who).some(e => e.scene === "drugSqueezed" && e.kind === "grudge"), "the client remembers it");
            assert.equal(DP().canExploit(who), false, "once a day");
        } finally { restore(); }
    });

    test("credit grows a debt that can be collected, with or without threats", () => {
        fresh([flask]);
        const { who, restore } = addict();
        try {
            DP().exploit(who, "credit");
            assert.equal(DP().client(who).credit, 18);
            assert.equal(DP().canCollect(who), true);
            setup.NPCEconomy.profile(who).wallet = 5;
            DP().collect(who, false);
            assert.equal(DP().client(who).credit, 13);
        } finally { restore(); }
    });

    test("a supervisor hooked on the player's supply can push the player's standing", () => {
        fresh([flask]);
        const { who, restore } = addict();
        const active = setup.Careers.active;
        const career = { supervisorId: who.id, standing: 0 };
        setup.Careers.active = () => ({ career });
        try {
            assert.ok(DP().exploitChoices(who).includes("goodWord"));
            DP().exploit(who, "goodWord");
            assert.equal(career.standing, 10);
        } finally { setup.Careers.active = active; restore(); }
    });

    test("cutting turns one flask into two contaminated ones", () => {
        fresh([flask]);
        assert.equal(DP().cutDose(), true);
        assert.equal(setup.Drugs.inventoryDoseCount(), 2);
        const lots = setup.Drugs.ensure().carriedLots;
        assert.ok(lots.every(lot => lot.contaminated && lot.cut));
    });

    test("deep resentment ends in a denunciation or an ambush", () => {
        fresh([], 30);
        const { who, restore } = addict(false);
        const random = setup.Utils.randomInt;
        setup.Utils.randomInt = (a) => a;
        try {
            const client = DP().client(who, true);
            client.resentment = 90;
            const heat = setup.Clandestine.ensure().playerHeat;
            DP().dailyConsequences();
            const notices = DP().ensure().notices.map(n => n.kind);
            assert.ok(notices.includes("denounced") || notices.some(k => k.startsWith("revenge")), notices.join(","));
            assert.ok(setup.Clandestine.ensure().playerHeat > heat || notices.some(k => k.startsWith("revenge")));
            assert.ok(client.resentment < 90);
        } finally { setup.Utils.randomInt = random; restore(); }
    });

    const DR = () => setup.DrugReckoning;
    const withRolls = (value, fn) => { const r = setup.Utils.randomInt; setup.Utils.randomInt = (a, b) => (value === "min" ? a : b); try { return fn(); } finally { setup.Utils.randomInt = r; } };

    test("a fake flask looks pure until hours later in the inventory", () => {
        fresh([], 80);
        const who = dealer();
        const old = DR().scamChance; DR().scamChance = () => 100;
        try { setup.Clandestine.purchaseDose(who, { networkId: setup.Clandestine.primaryNetwork(who), credit: false }); }
        finally { DR().scamChance = old; }
        const lot = setup.Drugs.ensure().carriedLots.at(-1);
        assert.ok(lot && lot.scam, "the lot is a scam");
        assert.equal(lot.quality, "diluted");
        assert.equal(setup.Drugs.displayedQuality(lot), lot.scam.claimed, "shown as sold at first");
        assert.equal(setup.Drugs.inventoryLotNote(lot), null);
        assert.equal(DR().unconfrontedScam(who), null, "nothing to complain about yet");
        setup.WorldState.setClock(setup.WorldState.currentDay(), 17, 0);
        assert.equal(setup.Drugs.displayedQuality(lot), "diluted");
        assert.match(setup.Drugs.inventoryLotNote(lot), /./);
        assert.ok(DR().unconfrontedScam(who));
        const tokens = setup.Economy.tokens();
        withRolls("max", () => DR().confront(who, false));
        assert.ok(lot.scam.confronted);
        assert.ok(setup.Economy.tokens() >= tokens);
    });

    test("a collapsed client's family comes the next day as a forced event", () => {
        fresh([], 40);
        const { who, restore } = addict(false);
        try {
            const relative = DR().relativeOf(who) || adults().find(p => p.id !== who.id);
            if (!DR().relativeOf(who)) who.partnerId = relative.id;
            const client = DP().client(who, true);
            client.collapses = 1;
            DR().daily();
            const trouble = DR().state().troubles[0];
            assert.ok(trouble && trouble.kind === "relative" && trouble.cause === "collapse");
            trouble.dueDay = setup.WorldState.currentDay();
            const definition = setup.ContextEvents.definition(DR().EVENT_ID);
            assert.equal(Boolean(definition.forceTrigger({}, {})), true);
            const result = DR().answer(trouble, "promise");
            assert.equal(result.key, "drugs.reckoning.relative.promised");
            assert.equal(client.promisedUntil, setup.WorldState.currentDay() + DR().PROMISE_DAYS);
            // Selling to them again breaks the promise and brings the guard.
            const denunciations = setup.Clandestine.ensure().denunciations;
            client.lastSaleDay = setup.WorldState.currentDay() + 1;
            setup.WorldState.setClock(setup.WorldState.currentDay() + 1, 9, 0);
            DR().daily();
            assert.equal(setup.Clandestine.ensure().denunciations, denunciations + 1);
        } finally { restore(); }
    });

    test("paid blackmail comes back for more, a failed threat brings a search", () => {
        fresh(["myceliumWaterFlask", "myceliumWaterFlask"], 100);
        const blackmailer = adults()[2];
        const trouble = DR().addTrouble("blackmail", blackmailer.id, { demand: DR().blackmailDemand() });
        withRolls("min", () => DR().answer(trouble, "pay"));
        assert.equal(DR().state().blackmailStage, 1);
        const again = DR().state().troubles.find(t => t.kind === "blackmail");
        assert.ok(again && again.demand > trouble.demand, "the next demand is higher");
        const resolve = DR().resolve; DR().resolve = () => ({ success: false, outcome: "failure" });
        try { DR().answer(again, "threaten"); } finally { DR().resolve = resolve; }
        assert.equal(setup.Drugs.inventoryDoseCount(), 0, "the guard took the flasks");
        assert.ok(DR().state().searches >= 1);
    });

    test("every predation text exists in the four languages", () => {
        const keys = Object.keys(setup.translations.en).filter(k => k.startsWith("drugs.predation.") || k.startsWith("drugs.reckoning."));
        assert.ok(keys.length >= 50);
        for (const lang of ["fr", "es", "hu"]) {
            const missing = keys.filter(k => !setup.translations[lang] || !setup.translations[lang][k]);
            assert.deepEqual(missing, [], `${lang} missing`);
        }
    });
}
