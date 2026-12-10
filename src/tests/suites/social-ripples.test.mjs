export function registerSocialRipplesTests(h) {
    const { testAt, assert, reset, setup } = h;
    let order = 880;
    const test = (label, fn) => testAt(order++, `social ripples: ${label}`, fn);
    const person = (id, age = 34) => ({
        id, age, alive: true, firstName: `Resident${id}`, lastName: "Test",
        occupation: "worker", workLocation: 7,
        personality: { suspicion: 10, honesty: 85, empathy: 65 },
        knowledge: { nameLevel: 2, occupationLevel: 0, traits: [] },
        playerRelation: { trust: 20 }, traits: [], socialLinks: [],
        state: { currentLocation: 7, activity: "resting", mood: "neutral" }
    });
    const world = (...people) => reset({
        day: 3, hour: 14, locationId: 7,
        npcPopulation: people, npcPopulationGenerated: true
    });
    const contact = (speaker, listener, trust = 70, role = "coworker") => {
        speaker.socialLinks.push({ targetId: listener.id, roles: [role], trust, affinity: 30, resentment: 0 });
        listener.socialLinks.push({ targetId: speaker.id, roles: [role], trust, affinity: 30, resentment: 0 });
    };
    const event = (id, speaker, kind = "gratitude", more = {}) => setup.EventLedger.emit({
        id, source: "context", family: "old-incident", type: "sceneResolution",
        actorIds: [speaker.id], witnessIds: [speaker.id], knownTo: ["player"],
        truth: { secretCulprit: "the actual culprit must stay hidden" },
        social: [{ personId: speaker.id, kind, scene: "workshop" }], ...more
    });
    const advance = day => {
        setup.WorldState.setClock(day, 13, 0);
        return setup.SocialRipples.onTimeStep();
    };
    const confident = (who, loyalty = 80, courage = 70) => {
        who.behaviourProfile = {
            version: setup.NPCBehaviour.VERSION,
            dimensions: { opportunism: 25, loyalty, vindictiveness: 20,
                riskTolerance: courage, dominance: 40, compassion: 80 },
            motivations: ["duty", "security", "family"]
        };
    };

    test("old incident reaches a trusted coworker after one day, not instantly", () => {
        const a = person("a"), b = person("b"), c = person("c"); world(a, b, c);
        contact(a, b); confident(b);
        event("an-old-accident", a);
        assert.equal(setup.SocialRipples.ensure().queue.length, 1);
        assert.equal(setup.EventLedger.knows("an-old-accident", "npc:b"), false);
        assert.equal(advance(3), 0);
        assert.equal(b.socialAftermath, undefined);
        assert.equal(advance(4), 1);
        assert.equal(setup.EventLedger.knows("an-old-accident", "npc:b"), true);
        assert.equal(setup.EventLedger.knows("an-old-accident", "npc:c"), false);
        assert.equal(b.socialAftermath.length, 1);
        assert.equal(b.socialAftermath[0].via, "rumour");
        assert.equal(b.socialAftermath[0].reporterId, "a");
        assert.equal(b.socialAftermath[0].originDay, 4);
        assert.equal(setup.SocialAftermath.next(b), null);
        assert.equal(advance(6), 0);
        assert.equal(setup.SocialAftermath.next(b).via, "rumour");
    });

    test("second-hand account cannot expose source event secret", () => {
        const a = person("a"), b = person("b"); world(a, b); contact(a,b);
        event("secret-fraud", a, "grudge"); advance(4);
        const visible = JSON.stringify(setup.EventLedger.forObserver("npc:b"));
        assert(!visible.includes("actual culprit"));
        assert(!visible.includes("secretCulprit"));
        assert(!visible.includes("the actual culprit"));
        assert(visible.includes("firsthand"));
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("actual culprit"));
        const rumour = setup.EventLedger.ensure().records.find(item => item.source === "socialRipple");
        assert.equal(rumour.witnessIds.length, 0, "hearsay is not eyewitness testimony");
        assert.equal(rumour.truth.hearsay, true);
    });

    test("a distrusted acquaintance hears the allegation but does not adopt it", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b,-80);
        confident(b);
        event("not-convinced", a, "grudge"); advance(4);
        assert.equal(setup.EventLedger.knows("not-convinced", "npc:b"), true);
        assert.equal(b.socialAftermath, undefined);
        assert.equal(setup.EventLedger.forObserver("npc:b").find(item => item.id === "not-convinced").account.reliability, "doubted");
    });

    test("leverage and private incidents never become automatic gossip", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b);
        event("private-blackmail", a, "leverage");
        event("private-agreement", a, "gratitude", { social: [{personId:a.id,kind:"gratitude",scene:"debt",private:true}] });
        assert.equal(setup.SocialRipples.ensure().queue.length, 0);
        assert.equal(advance(4), 0);
        assert.equal(setup.EventLedger.knows("private-blackmail", "npc:b"), false);
    });

    test("a false allegation remains explicitly a belief, not established truth", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b);
        event("unfounded-charge",a,"grudge"); advance(4);
        const account = setup.EventLedger.forObserver("npc:b").find(item => item.id === "unfounded-charge");
        assert.equal(account.account.firsthand, false);
        assert.equal(account.account.reliability, "believed");
        assert.equal(account.account.sourceId, "a");
        assert.equal(b.socialAftermath[0].kind, "grudge");
        assert.equal(b.socialAftermath[0].via, "rumour");
    });

    test("a single event reaches at most two established adult contacts", () => {
        const a = person("a"), b = person("b"), c = person("c"), d = person("d"), e = person("e", 16);
        world(a,b,c,d,e); [b,c,d,e].forEach(n => {contact(a,n,80);confident(n);});
        event("small-news",a); const count=advance(4);
        assert.equal(count,2);
        assert.equal([b,c,d,e].filter(n => n.socialAftermath && n.socialAftermath.length).length,2);
        assert.equal(e.socialAftermath,undefined);
    });

    test("a rumour does not spread through an unlimited chain", () => {
        const a = person("a"), b = person("b"), c = person("c");
        world(a,b,c); contact(a,b); contact(b,c);
        event("one-link-at-a-time",a); advance(4); advance(5); advance(6);
        assert.equal(c.socialAftermath, undefined);
        assert.equal(setup.EventLedger.knows("one-link-at-a-time", "npc:c"), false);
        assert.equal(setup.SocialRipples.ensure().queue.length, 0);
    });

    test("contradictory eyewitness accounts affect the two residents relationship", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b,60);
        setup.EventLedger.emit({ id: "two-sides", source:"context", family:"old-story",
            witnessIds:[a.id,b.id], knownTo:["player"],
            social:[{personId:a.id,kind:"gratitude",scene:"debt"}, {personId:b.id,kind:"grudge",scene:"debt"}] });
        assert.equal(a.socialAftermath.length,1);
        assert.equal(b.socialAftermath.length,1);
        assert.equal(advance(4),0);
        assert.equal(setup.NPC.getLink(a,b.id).trust,57);
        assert.equal(setup.NPC.getLink(b,a.id).trust,58);
        assert.equal(advance(5),0);
        assert.equal(setup.NPC.getLink(a,b.id).trust,57);
    });

    test("a friendly resident may stand up for the player, impacting the district", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b); confident(b,82,85);
        event("he-was-helped",a); advance(4); advance(6);
        const echo=setup.SocialAftermath.next(b);
        assert(echo && echo.via==="rumour");
        assert(setup.SocialAftermath.line(b, echo).length > 50);
        const next = setup.SocialAftermath.opening(b);
        const provider = setup.ConversationProviders.list().find(p=>p.id==="socialAftermath");
        assert.equal(provider.mode(b,next).groups[0].actions[2].labelKey, "social.aftermath.choice.support");
        const before=setup.Reputation.district.get(7);
        const result=setup.SocialAftermath.respond(b, echo.id, "ask");
        assert.equal(result.text, setup.t("social.aftermath.result.gaveSupport"));
        assert.equal(setup.Reputation.district.get(7), before+1);
        assert.equal(b.socialAftermath[0].status,"resolved");
        const recordCount=setup.EventLedger.ensure().records.length;
        setup.SocialAftermath.respond(b,echo.id,"ask");
        assert.equal(setup.EventLedger.ensure().records.length,recordCount);
        assert.equal(setup.Reputation.district.get(7), before+1);
    });

    test("a fearful supporter may refuse to speak against a supervisor", () => {
        const a = person("a"), b = person("b"); world(a,b); contact(a,b); confident(b,82,20);
        event("she-told-him",a); advance(4); advance(6);
        const before=setup.Reputation.district.get(7);
        const echo=setup.SocialAftermath.next(b);
        const result=setup.SocialAftermath.respond(b,echo.id,"ask");
        assert.equal(result.text,setup.t("social.aftermath.result.refusedSupport"));
        assert.equal(setup.Reputation.district.get(7),before);
    });

    test("a hostile listener will not back a newcomer accused by a friend", () => {
        const a=person("a"), b=person("b");world(a,b);contact(a,b);confident(b);
        event("bad-story",a,"grudge");advance(4);advance(6);
        const echo=setup.SocialAftermath.next(b);
        assert.equal(setup.SocialAftermath.respond(b,echo.id,"ask").text,setup.t("social.aftermath.result.refusedHostile"));
    });

    test("more pre-existing stories author specific witnesses, not guessed NPCs", () => {
        const a=person("a");world(a);
        for(const [id,outcome,kind] of [
            ["story_newcomer_price","exposed","grudge"],
            ["story_three_tokens","bluff_success","respect"],
            ["story_foreman_favor","accepted","leverage"],
            ["story_verrier_object","help_kept","gratitude"],
            ["arc_small_debt_shark","fight_win","grudge"]
        ]) {
            const signal=setup.SocialAftermath.signalsForContext({eventId:id,actorIds:[a.id]}, {outcome,details:{}});
            assert.equal(signal[0].kind,kind,id);
            assert.equal(signal[0].personId,a.id,id);
        }
    });

    test("rumour, refusals and location names exist in all four UI languages", () => {
        for(const language of ["en","fr","es","hu"]) {
            const strings=setup.translations[language];
            for(const key of ["social.aftermath.open.rumour.grudge","social.aftermath.open.rumour.gratitude",
                "social.aftermath.open.rumour.respect","social.aftermath.choice.support","social.aftermath.result.gaveSupport",
                "social.aftermath.result.refusedSupport","social.aftermath.result.refusedHostile",
                "social.aftermath.scene.foreman","social.aftermath.scene.market","social.aftermath.scene.racket",
                "social.aftermath.scene.infirmary","social.aftermath.scene.shark"]) {
                assert.equal(typeof strings[key],"string",`${language}: ${key}`);
                assert(strings[key].length >= 6);
            }
        }
    });
}
