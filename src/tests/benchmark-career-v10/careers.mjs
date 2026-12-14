/* Career adapters for the generic 50-day bot (career50.mjs), v0.3.93.
 *
 * Each adapter only calls the player-facing API of its district: apply, work
 * a shift, accept an offered promotion. Hiring follows the real path of the
 * district (direct application, trial, small jobs noticed by the employer,
 * recruitment quiz, employer met on the square). Nothing is granted. */

/* Requirements give skills either as { skill: level } or as one level for
 * every skill of the current post. */
export function requiredSkills(req, gradeSkills) {
    if (!req || req.skills == null) return {};
    if (typeof req.skills === "object") return { ...req.skills };
    const level = Number(req.skills) || 0;
    return Object.fromEntries((gradeSkills || []).map(id => [id, level]));
}

/* Workshops, warehouses, restaurant, infirmary and mycelium share one shape. */
function standard(S, api, type, { reqWithType = false, shiftConfirm = false } = {}) {
    const P = () => S[api];
    return {
        data: () => P().careerData(type),
        career: () => P().careerData(type).career,
        grades: () => P().careerData(type).grades,
        requirements: next => reqWithType ? P().promotionRequirements(type, next) : P().promotionRequirements(next),
        shift: () => shiftConfirm ? P().workShift(type, true) : P().workShift(type),
        accept: () => P().acceptPromotion(type),
        supervisor: () => P().supervisor(type),
        canFit: minutes => P().canFit(minutes),
        isOpen: () => P().isOpen(),
        prepare: () => P().prepareVisit()
    };
}

/* recruit(ctx) returns true once employed. ctx gives the bot's helpers. */
/* Stall business after the shift: buy the stall when allowed and
   affordable, keep three goods on display (bought below their list price),
   then open the stall while the market has time left. */
function stallDay(S, ctx) {
    const CS = S.CentralSquare, st = CS.ensure(), market = st.marketCareer;
    if (!ctx.alive() || !CS.marketIsOpen()) return;
    if (!st.stall.owned) {
        const eligible = market.grade >= 2 && market.standing >= 30;
        if (eligible && S.Economy.tokens() >= CS.STALL_PRICE + ctx.reserve() + 10) ctx.action("buyStall", () => CS.buyStall());
        if (!st.stall.owned) return;
    }
    const budget = () => S.Economy.tokens() - ctx.reserve() - 4;
    const goods = CS.MARKET_ITEMS.filter(i => i.type === "item")
        .map(i => ({ id: i.id, cost: CS.dailyPrice(i.id), resale: Math.max(1, Math.round(i.basePrice * 1.2)) }))
        .filter(g => g.cost > 0 && g.resale - g.cost >= 2)
        .sort((a, b) => (b.resale - b.cost) - (a.resale - a.cost));
    for (let i = 0; i < 6 && st.stall.stock.length < 3 && !st.stall.pendingOffer; i++) {
        const g = goods.find(x => x.cost <= budget());
        if (!g || (S.Inventory && !S.Inventory.canAdd(1))) break;
        if (!ctx.action("buyStallGoods", () => CS.buyItem(g.id), { item: g.id, cost: g.cost })) break;
        ctx.action("stockStall", () => CS.stockStallItem(g.id), { item: g.id });
    }
    for (let i = 0; i < 3 && ctx.alive() && st.stall.stock.length && CS.canFitBeforeClose(60); i++) {
        if (ctx.needsBreak && ctx.needsBreak()) ctx.eatDrink();
        ctx.action("openStall", () => CS.openStall(), { stock: st.stall.stock.length });
        const offer = st.stall.pendingOffer;
        if (offer) {
            const g = goods.find(x => x.id === offer.itemId);
            // A haggled price above cost is still a sale; below it, try a counter.
            if (!g || offer.offer >= g.cost + 1) ctx.action("acceptStallOffer", () => CS.acceptStallOffer(), { offer: offer.offer });
            else ctx.action("counterStallOffer", () => CS.counterStallOffer(), { offer: offer.offer });
        }
    }
}

export function careerAdapters(S) {
    const W = S.Workshops, WH = S.Warehouses, R = S.CommunalRestaurant, I = S.InfirmaryDistrict, MY = S.MyceliumWorks, IN = S.InsectWorks, CS = S.CentralSquare;
    const direct = (open, apply) => ctx => {
        if (!open()) { ctx.block("workplaceClosed"); return false; }
        ctx.action("applyCareer", apply);
        return ctx.employed();
    };
    return {
        reparateur: {
            label: "Réparateur", key: "workshops:repair", location: 8, occupation: "mechanic",
            ...standard(S, "Workshops", "repair", { reqWithType: true, shiftConfirm: true }),
            recruit: direct(() => W.isOpen(), () => W.applyCareer("repair"))
        },
        reserve: {
            label: "Réserves du restaurant", key: "communalRestaurant:stores", location: 9, occupation: "cookPreserver",
            ...standard(S, "CommunalRestaurant", "stores"),
            recruit: direct(() => R.isOpen(), () => R.applyCareer("stores"))
        },
        manutentionnaire: {
            label: "Manutention aux entrepôts", key: "warehouses:handling", location: 7, occupation: "scavenger",
            ...standard(S, "Warehouses", "handling"),
            recruit: ctx => {
                if (!WH.isOpen() || WH.trialAttemptedToday("handling") || !WH.canFit(WH.RECRUITMENT_TRIAL_DURATION)) { ctx.block("recruitmentTrialUnavailable"); return false; }
                ctx.action("recruitmentTrial", () => WH.applyCareer("handling"));
                return ctx.employed();
            }
        },
        magasinier: {
            label: "Registres des entrepôts", key: "warehouses:records", location: 7, occupation: "fence",
            ...standard(S, "Warehouses", "records"),
            recruit: ctx => {
                if (!WH.isOpen() || WH.trialAttemptedToday("records") || !WH.canFit(WH.RECRUITMENT_TRIAL_DURATION)) { ctx.block("recruitmentTrialUnavailable"); return false; }
                ctx.action("recruitmentTrial", () => WH.applyCareer("records"));
                return ctx.employed();
            }
        },
        pharmacien: {
            label: "Pharmacie", key: "infirmary:pharmacy", location: 3, occupation: "medic",
            ...standard(S, "InfirmaryDistrict", "pharmacy", { shiftConfirm: true }),
            /* The infirmary notices helpers: cleaning tools and sorting
             * remedies can lead to a pharmacy offer. */
            recruit: ctx => {
                if (I.ensure().pendingRecruitment?.type === "pharmacy") { ctx.action("acceptRecruitment", () => I.acceptRecruitment("pharmacy")); return ctx.employed(); }
                if (!I.isOpen()) { ctx.block("workplaceClosed"); return false; }
                const ids = Object.keys(I.SMALL_JOBS);
                const id = ["sortRemedies", "cleanTools"].find(j => I.canFit(I.SMALL_JOBS[j].duration) && S.CasualWork.canAccept(3, j, ids));
                if (!id) { ctx.block("noPharmacyHelperJob"); return false; }
                const job = I.SMALL_JOBS[id];
                if (S.Survival.activityRiskAssessment(job.duration, { ...(job.activity || { intensity: "light", heat: "normal" }), skills: job.skills }).reasons.length) { ctx.block("recruitmentJobRisk"); return false; }
                ctx.action("recruitmentJob", () => I.doSmallJob(id, true), { id });
                if (I.ensure().pendingRecruitment?.type === "pharmacy") ctx.action("acceptRecruitment", () => I.acceptRecruitment("pharmacy"));
                return ctx.employed();
            }
        },
        "presse-myc": {
            label: "Presse de mycélium", key: "myceliumWorks:press", location: 6, occupation: "myceliumHarvester",
            ...standard(S, "MyceliumWorks", "press", { reqWithType: true, shiftConfirm: true }),
            /* A worker approaches the visitor at random; the bot answers the
             * recruitment quiz in drain() and accepts a passed offer. */
            recruit: ctx => myceliumRecruit(S, ctx),
            quizType: "press"
        },
        "coupe-ronde": {
            label: "Coupe de Rondes", key: "myceliumWorks:cutter", location: 6, occupation: "rondeCollector",
            ...standard(S, "MyceliumWorks", "cutter", { reqWithType: true, shiftConfirm: true }),
            recruit: ctx => myceliumRecruit(S, ctx),
            quizType: "cutter"
        },
        "eleveur-insectes": {
            label: "Élevage d'insectes", key: "insectWorks:insect", location: 5, occupation: "insectKeeper",
            data: () => ({ career: IN.ensure().career, grades: IN.CAREER_GRADES }),
            career: () => IN.ensure().career,
            grades: () => IN.CAREER_GRADES,
            requirements: next => IN.PROMOTIONS[next] || null,
            shift: () => IN.workShift(),
            accept: () => IN.acceptPromotion(),
            supervisor: () => IN.supervisor(),
            canFit: minutes => IN.canFitShift(minutes),
            isOpen: () => IN.servicesOpen(),
            prepare: () => IN.prepareVisit(),
            /* One supervised trial a day; failing it only costs the day. */
            recruit: ctx => {
                const trial = IN.careerTrial();
                if (!IN.servicesOpen() || !trial || IN.ensure().careerTrial.attempted || !IN.canFitShift(trial.duration)) { ctx.block("insectTrialUnavailable"); return false; }
                ctx.action("careerTrial", () => IN.applyCareer(), { trial: trial.id });
                return ctx.employed();
            }
        },
        marchand: {
            label: "Marchand salarié", key: "central:market", location: 4, occupation: "fence",
            data: () => CS.careerData("market"),
            career: () => CS.careerData("market").career,
            grades: () => CS.careerData("market").grades,
            requirements: next => CS.marketPromotionRequirements(next),
            shift: () => CS.workMarketShift(true),
            accept: () => CS.acceptPromotion("market"),
            supervisor: () => CS.marketSupervisor(),
            canFit: () => CS.marketIsOpen(),
            isOpen: () => CS.marketIsOpen(),
            prepare: () => CS.prepareVisit(),
            recruit: ctx => centralRecruit(S, ctx, "market"),
            recruitType: "market"
        },
        /* Independent merchant: starts as a market hand, buys the stall as
           soon as the market allows it, then resells goods bought cheap. */
        marchandIndependant: {
            label: "Marchand indépendant", key: "central:market", location: 4, occupation: "fence",
            data: () => CS.careerData("market"),
            career: () => CS.careerData("market").career,
            grades: () => CS.careerData("market").grades,
            requirements: next => CS.marketPromotionRequirements(next),
            shift: ctx => { const ok = CS.workMarketShift(true); stallDay(S, ctx); return ok; },
            accept: () => CS.acceptPromotion("market"),
            supervisor: () => CS.marketSupervisor(),
            canFit: () => CS.marketIsOpen(),
            isOpen: () => CS.marketIsOpen(),
            prepare: () => CS.prepareVisit(),
            recruit: ctx => centralRecruit(S, ctx, "market"),
            recruitType: "market",
            stallReport: () => { const st = CS.ensure().stall; return { owned: st.owned, sales: st.sales, revenue: st.revenue, stock: st.stock.length }; }
        },
        coursier: {
            label: "Coursier", key: "central:courier", location: 4, occupation: "scavenger",
            data: () => CS.careerData("courier"),
            career: () => CS.careerData("courier").career,
            grades: () => CS.careerData("courier").grades,
            requirements: next => CS.courierPromotionRequirements(next),
            shift: () => CS.workCourierRoute(true),
            accept: () => CS.acceptPromotion("courier"),
            supervisor: () => CS.courierSupervisor(),
            canFit: () => CS.marketIsOpen(),
            isOpen: () => CS.marketIsOpen(),
            prepare: () => CS.prepareVisit(),
            recruit: ctx => centralRecruit(S, ctx, "courier"),
            recruitType: "courier"
        }
    };
}

/* On the central square a job is first noticed (watching the square or
 * hearing a rumour), then asked for in a conversation with the employer. */
function centralRecruit(S, ctx, type) {
    const CS = S.CentralSquare;
    if (!CS.marketIsOpen()) { ctx.block("marketClosed"); return false; }
    const lead = CS.careerLead(type);
    /* A player looking for this job watches the square a while, not once. */
    for (let i = 0; i < 4 && !CS.careerLead(type)?.discovered && CS.marketIsOpen(); i++) ctx.action("observeSquare", () => CS.observeSquare());
    if (!CS.careerLead(type)?.discovered) { ctx.block("noJobLeadYet"); return false; }
    /* A rumour gives a name, not a face: ask the people on the square, then
     * wait a little for the employer to come by or to be free to talk. */
    for (let i = 0; i < 5 && !ctx.employed() && CS.marketIsOpen(); i++) {
        const employer = CS.careerEmployer(type);
        const lead2 = CS.careerLead(type);
        const available = p => S.NPC.isVisibleToPlayer(p) && S.NPC.conversationAvailability(p).available;
        if (employer && CS.careerEmployerIsPresent(type) && available(employer) && (lead2.identified || lead2.source === "observation")) {
            ctx.talk(employer, { recruit: type });
            if (ctx.employed() || CS.careerLead(type)?.applicationStage === "hired") break;
        } else if (lead2.source === "rumour" && !lead2.identified) {
            const helper = S.World.presentPeople().find(p => p.alive && Number(p.age) >= 18 && p.id !== employer?.id && available(p));
            if (helper) ctx.talk(helper, { recruit: type });
        }
        if (ctx.employed()) break;
        ctx.block(CS.careerEmployerIsPresent(type) ? "employerBusy" : "employerAbsent");
        ctx.action("waitForEmployer", () => S.GameTime.waitThirtyMinutes());
    }
    return ctx.employed();
}

/* At the mycelium works a worker may come and sound out an observer; the
 * recruitment quiz and the offer are answered in the bot's modal handler. */
function myceliumRecruit(S, ctx) {
    const MY = S.MyceliumWorks;
    for (let i = 0; i < 3 && !ctx.employed(); i++) {
        if (!MY.isOpen() || !MY.canFit(60)) { ctx.block("workplaceClosed"); break; }
        ctx.action("observeWorks", () => MY.observeWorks());
    }
    if (!ctx.employed()) ctx.block("noRecruiterYet");
    return ctx.employed();
}
