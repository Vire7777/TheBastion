/* Career viability (v0.3.93): the early failure spiral found by the 50-day
 * career benchmarks with five seeds. Each rule below removed one amplifier of
 * that spiral; these tests keep them in place. */
export function registerCareerViabilityTests(h) {
    const { testAt, assert, setup, context, reset, flattenDom } = h;

    const freshDay = () => reset({
        day: 6, hour: 9, minute: 0, money: 20, fatigue: 0, hunger: 0, thirst: 0, health: 100,
        character: setup.CharacterCreation.newCharacter()
    });

    testAt(3002.01, "career viability: overdue credit lines from one creditor cost one late fee and one reputation loss per day", () => {
        freshDay();
        const P = setup.EconomicPressure;
        for (let i = 0; i < 4; i += 1) {
            P.addDebt({ creditorId: "market", locationId: 4, principal: 1, fee: 0, dueMinute: P.absoluteMinute() + 60 });
        }
        P.addDebt({ creditorId: "restaurant", locationId: 9, principal: 1, fee: 0, dueMinute: P.absoluteMinute() + 60 });
        const owedBefore = P.totalDebt();
        const bastionBefore = setup.Reputation.bastion.get();
        h.setAbsoluteMinute(P.absoluteMinute() + 120);
        P.processOverdueDebts();
        P.processOverdueDebts();
        assert.equal(P.totalDebt() - owedBefore, 2, "one late fee per creditor (market, restaurant), not per line");
        assert.equal(bastionBefore - setup.Reputation.bastion.get(), 2, "one Bastion reputation loss per creditor");
        assert(P.debts().every(debt => debt.status === "overdue"), "every late line is still marked overdue");
    });

    testAt(3002.02, "career viability: at work a supervisor's first impression weighs less than trust and stays within +/-8", () => {
        const hostile = { playerRelation: { familiarity: 8, affinity: -60, trust: -40, respect: -30, resentment: 40 } };
        const friendly = { playerRelation: { familiarity: 60, affinity: 60, trust: 60, respect: 60 } };
        const disliked = { playerRelation: { familiarity: 8, affinity: -34, trust: 0, respect: 0 } };
        const work = { context: "work" };
        assert.equal(setup.InteractionResolution.relationModifier(hostile, "forgeShift", work), -8);
        assert.equal(setup.InteractionResolution.relationModifier(friendly, "forgeShift", work), 8);
        assert(setup.InteractionResolution.relationModifier(disliked, "forgeShift", work) > -3,
            "mere dislike from a first impression must not decide a shift");
        assert(setup.InteractionResolution.relationModifier(hostile, "talk", { context: "social" }) < -15,
            "social interactions keep the full relation modifier");
    });

    testAt(3002.03, "career viability: a work check produces disasters only on rolls above the floor", () => {
        const roll = setup.InteractionResolution.rollPercent, level = context.settings.soupirDifficulty;
        try {
            // The floor is checked at the hardest ordinary level, Difficile.
            context.settings.soupirDifficulty = "hard";
            setup.InteractionResolution.rollPercent = () => setup.InteractionResolution.WORK_DISASTER_FLOOR;
            const work = setup.InteractionResolution.resolve(null, { context: "work", difficulty: 200, includeCondition: false });
            assert.equal(work.chance <= 5, true);
            assert.equal(work.outcome, "failure", "a hopeless worker fails rather than causing an accident");
            const social = setup.InteractionResolution.resolve(null, { context: "social", difficulty: 200, includeCondition: false });
            assert.equal(social.outcome, "disaster", "non-work checks keep their bands");
            setup.InteractionResolution.rollPercent = () => setup.InteractionResolution.WORK_DISASTER_FLOOR + 1;
            assert.equal(setup.InteractionResolution.resolve(null, { context: "work", difficulty: 200, includeCondition: false }).outcome, "disaster");
        } finally {
            context.settings.soupirDifficulty = level;
            setup.InteractionResolution.rollPercent = roll;
        }
    });

    testAt(3002.04, "career viability: the combined reputation penalty of a work roll is limited", () => {
        const components = { individualReputation: -8, bastionReputation: -9, districtReputation: -4, professionalStanding: -5, skills: 12 };
        setup.InteractionResolution.limitWorkReputationPenalty(components);
        const total = components.individualReputation + components.bastionReputation + components.districtReputation + components.professionalStanding;
        assert(Math.abs(total - setup.InteractionResolution.WORK_REPUTATION_FLOOR) < 0.3, `combined penalty ${total}`);
        assert.equal(components.skills, 12, "skills are untouched");
        const mild = { individualReputation: -2, bastionReputation: 3, districtReputation: -1, professionalStanding: 0 };
        setup.InteractionResolution.limitWorkReputationPenalty(mild);
        assert.deepEqual(mild, { individualReputation: -2, bastionReputation: 3, districtReputation: -1, professionalStanding: 0 });
    });

    testAt(3002.05, "career viability: the first shifts of a new job get the induction bonus, then it ends", () => {
        freshDay();
        const active = setup.Careers.active;
        try {
            setup.Careers.active = () => ({ grade: 0, shifts: 3 });
            assert.equal(setup.InteractionResolution.inductionModifier(), setup.InteractionResolution.INDUCTION_BONUS);
            setup.Careers.active = () => ({ grade: 0, shifts: setup.InteractionResolution.INDUCTION_SHIFTS });
            assert.equal(setup.InteractionResolution.inductionModifier(), 0);
            setup.Careers.active = () => ({ grade: 1, shifts: 2 });
            assert.equal(setup.InteractionResolution.inductionModifier(), 0, "promoted workers are no longer inducted");
            setup.Careers.active = () => null;
            assert.equal(setup.InteractionResolution.inductionModifier(), 0);
        } finally {
            setup.Careers.active = active;
        }
    });

    testAt(3002.06, "career viability: forge and repair shifts start at difficulty 6 and climb by 3 per grade", () => {
        assert.deepEqual([0, 1, 2, 3, 4].map(setup.Workshops.shiftDifficulty), [6, 9, 12, 15, 18]);
    });

    testAt(3002.07, "career viability: the first standard promotion only needs a supervisor who is not hostile", () => {
        assert.equal(setup.Careers.standardPromotionRequirements(1).trust, -10);
        const cold = { playerRelation: { trust: -9, respect: 1, affinity: -6 } };
        assert.equal(setup.Careers.professionalRelationMeets(cold, -10), true);
        assert.equal(setup.Careers.standardPromotionRequirements(2).trust, 5, "later promotions are unchanged");
    });

    testAt(3002.09, "career viability: asking the relic peddler why keeps the other choices usable", () => {
        freshDay();
        const opened = [];
        const open = setup.GameModal.open;
        const createElement = context.document.createElement;
        try {
            context.document.createElement = function (tag) {
                const node = createElement.call(this, tag);
                node.querySelectorAll = selector => selector === "button"
                    ? flattenDom(node).filter(child => child !== node && child.tagName === "BUTTON")
                    : [];
                return node;
            };
            setup.GameModal.open = (title, render, className) => {
                const content = context.document.createElement("div");
                opened.push(content);
                render(content);
                return true;
            };
            const instance = { relicId: "peddlerPocketTorch", actorIds: [], currentPrice: 100, initialPrice: 260, haggleRounds: 0 };
            setup.ExpeditionYard.renderPeddlerOffer(instance);
            const why = flattenDom(opened.at(-1)).find(node => node.tagName === "BUTTON" && node.textContent === setup.t("expedition.peddler.why.ask"));
            assert(why, "the why button is offered");
            why.click();
            const scene = flattenDom(opened.at(-1));
            assert(scene.some(node => node.textContent === setup.t("expedition.peddler.why.answer")), "the answer is shown");
            const leave = scene.find(node => node.tagName === "BUTTON" && node.textContent === setup.t("expedition.peddler.leave"));
            assert(leave && !leave.disabled, "the player can still leave the locked scene");
        } finally {
            setup.GameModal.open = open;
            context.document.createElement = createElement;
        }
    });

    testAt(3002.95, "extortion: a failed plea or threat cannot be retried until it works", () => {
        freshDay();
        const people = setup.NPC.ensurePopulation().filter(p => p.alive && Number(p.age) >= 21).slice(0, 3);
        const instance = { instanceId: "retry-extortion", eventId: "lower_extortion", actorIds: people.map(p => p.id) };
        const originalGroup = setup.InteractionResolution.resolveGroup, originalOpen = setup.ContextEvents.openScene;
        let shown = null;
        try {
            setup.InteractionResolution.resolveGroup = () => ({ outcome: "failure", success: false });
            setup.ContextEvents.openScene = (title, render) => { shown = context.document.createElement("div"); render(shown); return true; };
            const button = label => flattenDom(shown).find(b => b.tagName === "BUTTON" && String(b.textContent).includes(setup.t(label)));
            setup.LowerDistrict.renderExtortion(instance);
            assert.equal(button("lower.context.extortion.persuade").disabled, false);
            setup.LowerDistrict.resolveExtortionSocial(instance, "persuade");
            assert.equal(button("lower.context.extortion.persuade").disabled, true, "the plea already failed");
            assert.equal(button("lower.context.extortion.intimidate").disabled, false);
            setup.LowerDistrict.resolveExtortionSocial(instance, "intimidate");
            assert.equal(button("lower.context.extortion.intimidate").disabled, true, "the threat already failed");
            assert.equal(button("lower.context.extortion.fight").disabled, false, "fighting always remains");
        } finally {
            setup.InteractionResolution.resolveGroup = originalGroup;
            setup.ContextEvents.openScene = originalOpen;
        }
    });
}
