/* Shared off-career behaviour of the reference career bots (v0.3.93).
 *
 * A player with a job still pays the bills, takes small jobs to earn more,
 * and uses free time for colleagues, books and mentors. Before v0.3.93 each
 * bot did only part of this (the forge and kitchen bots never paid rent
 * arrears, and the care bot only looked for work at the infirmary).
 *
 * Every decision uses what a player can see: offer boards are read after
 * travelling to the district, never from a distance. */

/* Districts whose small jobs are posted on a public board and run through
 * setup.CasualWork.claim. Districts that reveal work through play (market,
 * workshops) are left to each bot. */
const BOARD_DISTRICTS = [
    { id: 9, api: "CommunalRestaurant" },
    { id: 7, api: "Warehouses" },
    { id: 3, api: "InfirmaryDistrict" },
    { id: 10, api: "LowerDistrict" },
    { id: 6, api: "MyceliumWorks" },
    { id: 13, api: "UpperDistrict" }
];

export function createLife(ctx) {
    const { S, P, H, go, action, block, report, min, now, alive, isStopped, prep = {}, homeDistrict = null } = ctx;
    report.oddJobs = report.oddJobs || [];
    report.billPayments = report.billPayments || [];
    const emptyBoards = new Map(); // district id -> day the board was seen empty
    const tokens = () => Number(S.Economy.tokens()) || 0;
    const day = () => Number(S.WorldState.currentDay()) || 1;
    const busy = () => isStopped() || !alive();
    const essentials = () => (S.Economy.supply("waterFlasks") < 1 ? 1 : 0) + (S.Economy.supply("foodRations") < 1 ? 2 : 0);
    /* A wound of 18 or more lowers every shift: treating it comes before
     * repaying credit or rent that is not yet threatening eviction. */
    // Money already owed to the underworld network for a finished job.
    function networkDue() {
        const m = S.UnderworldCareer?.ensure?.().mission;
        return m && m.done ? Number(m.due) || 0 : 0;
    }
    function careReserve() {
        const wounds = S.Survival.activeInjuries();
        if (!wounds.some(injury => injury.severity >= 18)) return networkDue();
        const kind = wounds.some(injury => injury.severity >= 30) ? "deep" : "dressing";
        return (Number(S.InfirmaryDistrict.treatmentPrice(kind)) || 0) + networkDue();
    }

    /* Rent: the weekly charge is taken automatically on its due day. */
    function billing() { return H.ensure().billing || {}; }
    function rentDueSoon() {
        const b = billing();
        if (!(b.rate > 0) || !(b.nextDueDay > 0)) return 0;
        return b.nextDueDay - day() <= 2 ? Number(b.rate) || 0 : 0;
    }
    function evictionDaysLeft() {
        const b = billing();
        if (!(b.arrears > 0) || !(b.overdueSinceDay > 0)) return Infinity;
        return (Number(S.Housing.EVICTION_GRACE_DAYS) || 14) - (day() - b.overdueSinceDay);
    }

    /* Money the player should hold soon: rent of the coming days, the rent
     * already late, the rescue bill and market credit falling due. */
    function moneyNeeded() {
        const medical = S.Survival.medicalDebt();
        const medicalSoon = medical.amount > 0 && medical.deadlineMinute - now() < 2880 ? S.Survival.medicalDebtNextAmount() : 0;
        const credit = S.EconomicPressure.debts().filter(d => d.amount > 0 && d.dueMinute - now() < 2880).reduce((sum, d) => sum + d.amount, 0);
        return rentDueSoon() + (Number(billing().arrears) || 0) + medicalSoon + credit + essentials() + 4;
    }

    function record(kind, amount, detail = {}) {
        report.billPayments.push({ clock: S.WorldState.clock(), kind, amount, cash: tokens(), ...detail });
    }

    /* Pay what is due, the soonest consequence first: an overdue rescue bill
     * means expulsion, unpaid rent means eviction, late credit costs a fee
     * and reputation every day. */
    function payBills() {
        if (busy()) return;
        // 1. Rescue bill: reserve 5 tokens over 48 h, 3 within 48 h, 0 within 24 h.
        const medical = S.Survival.medicalDebt();
        if (medical.amount > 0) {
            const left = medical.deadlineMinute - now();
            const reserve = left < 1440 ? 0 : left < 2880 ? 3 : 5;
            const budget = tokens() - reserve;
            const next = S.Survival.medicalDebtNextAmount();
            const amount = budget >= medical.amount ? medical.amount : budget >= next ? next : left < 2880 ? budget : Math.min(5, budget);
            if (amount > 0 && go(3)) {
                const paid = S.Survival.medicalDebt().amount;
                action("payMedicalDebt", () => S.Survival.payMedicalDebt(amount), { amount, due: medical.deadlineMinute });
                record("medical", paid - S.Survival.medicalDebt().amount, { left });
            } else if (amount <= 0) block("medicalDebtUnaffordable", { amount: medical.amount, due: medical.deadlineMinute });
        }
        if (busy()) return;
        // 2. Rent arrears: the full amount is due at once. Near eviction keep nothing back.
        const arrears = Number(billing().arrears) || 0;
        if (arrears > 0) {
            const reserve = evictionDaysLeft() <= 3 ? 0 : essentials() + 1 + careReserve();
            if (tokens() >= arrears + reserve) {
                if (ctx.home()) {
                    action("payRentArrears", () => H.payArrears(), { amount: arrears, daysLeft: evictionDaysLeft() });
                    record("rent", arrears - (Number(billing().arrears) || 0), { daysLeft: evictionDaysLeft() });
                }
            } else block("savingForRentArrears", { arrears, daysLeft: evictionDaysLeft() });
        }
        if (busy()) return;
        // 3. Market and restaurant credit, overdue lines first.
        const debts = S.EconomicPressure.debts().filter(d => d.amount > 0).sort((a, b) => a.dueMinute - b.dueMinute);
        for (const debt of debts) {
            // Unpaid rent leads to eviction: credit waits until the arrears are covered.
            const reserve = essentials() + 2 + rentDueSoon() + careReserve() + (Number(billing().arrears) || 0);
            if (tokens() < debt.amount + reserve) { block("savingToRepayCredit", { id: debt.id, amount: debt.amount, reserve }); break; }
            const before = S.EconomicPressure.totalDebt();
            action("payCredit", () => S.EconomicPressure.payDebt(debt.id), { id: debt.id, amount: debt.amount, due: debt.dueMinute });
            record("credit", before - S.EconomicPressure.totalDebt(), { creditor: debt.creditorId });
        }
    }

    function jobSkills(job) { return Array.isArray(job.skills) ? job.skills : Object.keys(job.skills || {}); }
    function jobActivity(job) { return job.activity || { intensity: job.intensity || "moderate", heat: "warm" }; }

    function fitForWork(maxFatigue) {
        return P.fatigue() <= maxFatigue && P.hunger() <= 62 && P.thirst() <= 50 && P.health() >= 75
            && !S.Survival.activeInjuries().some(injury => injury.severity >= 18);
    }

    /* One small job, in the first district on the route that posts one the
     * player can finish today. The bot's own workplace is tried first. */
    function oddJob({ reason = "extraIncome", maxFatigue = 50, latestStart = 16 * 60, maxVisits = 3 } = {}) {
        if (busy() || min() > latestStart || !fitForWork(maxFatigue)) return false;
        const route = BOARD_DISTRICTS.slice().sort((a, b) => (b.id === homeDistrict) - (a.id === homeDistrict));
        let visits = 0;
        for (const district of route) {
            if (visits >= maxVisits || busy() || min() > latestStart) break;
            if (emptyBoards.get(district.id) === day()) continue;
            const api = S[district.api];
            if (!api || !api.SMALL_JOBS || typeof api.doSmallJob !== "function") continue;
            if (typeof api.isOpen === "function" && S.WorldState.locationId() !== district.id && !api.isOpen()) continue;
            visits += 1;
            if (!go(district.id)) continue;
            if (S.WorldState.locationId() !== district.id) continue;
            if (!prep[district.id] && typeof api.prepareVisit === "function") api.prepareVisit();
            const ids = Object.keys(api.SMALL_JOBS);
            const offers = S.CasualWork.offerIds(district.id, ids).filter(id => S.CasualWork.canAccept(district.id, id, ids));
            const safe = offers.filter(id => {
                const job = api.SMALL_JOBS[id];
                const risk = S.Survival.activityRiskAssessment(job.duration, { ...jobActivity(job), skills: jobSkills(job) });
                return !risk.reasons.length;
            }).sort((a, b) => api.SMALL_JOBS[b].pay / api.SMALL_JOBS[b].duration - api.SMALL_JOBS[a].pay / api.SMALL_JOBS[a].duration);
            if (!safe.length) {
                emptyBoards.set(district.id, day());
                block(offers.length ? "oddJobTooRisky" : "oddJobBoardEmpty", { district: district.id });
                continue;
            }
            const id = safe[0], job = api.SMALL_JOBS[id], before = tokens(), started = now();
            action("oddJob", () => api.doSmallJob(id, true), { district: district.id, id, nominalPay: job.pay, duration: job.duration, reason });
            const done = now() > started;
            report.oddJobs.push({ clock: S.WorldState.clock(), district: district.id, id, reason, earned: tokens() - before, minutes: now() - started, done });
            if (done) return true;
        }
        return false;
    }

    /* Free time after the shift: earn more while it is early and the body
     * allows it, more readily when money is needed soon. */
    function freeTimeWork() {
        if (busy()) return false;
        const short = tokens() < moneyNeeded();
        if (short) return oddJob({ reason: "billsDue", maxFatigue: 55, latestStart: 17 * 60 });
        return oddJob({ reason: "extraIncome", maxFatigue: 40, latestStart: 15 * 60, maxVisits: 2 });
    }

    /* Wages in kind fill the bag with rations. Keep room for water: eat a
     * ration when hungry enough, otherwise give one to someone at the
     * communal restaurant. */
    function keepRoomForWater(slots = 2) {
        const R = S.CommunalRestaurant;
        for (let i = 0; i < 6 && !busy() && !S.Inventory.canAdd(slots) && S.Economy.supply("foodRations") > 1; i += 1) {
            const before = S.Inventory.count();
            if (P.hunger() >= 8) action("eatRationForSpace", () => S.Survival.consumeRation(), { reason: "keepRoomForWater" });
            else {
                if (!R.isOpen() || !go(9)) break;
                const person = R.presentDiners().find(p => p.alive && Number(p.age) >= 18);
                if (!person) { block("noDinerToShareWith"); break; }
                action("shareRationForSpace", () => R.shareRationWith(person), { reason: "keepRoomForWater" });
            }
            if (S.Inventory.count() >= before) break;
        }
        return S.Inventory.canAdd(1);
    }

    /* A boss who dislikes the player: a sensible player brings a gift now
     * and then (food, water, a few tokens, or an object suited to the trade)
     * to turn the opinion around. Only the best-received gift is offered. */
    const giftDays = new Map();
    /* Nothing in the bag pleases this boss: buy, at the market, the object
     * suited to their trade that they would like best, to give next time. */
    function shopForGift(person, spare) {
        const M = S.CentralSquare, SA = S.SocialActions;
        if (!M || spare < 20 || min() > 18 * 60 || !go(4, "BastionCentralSquare") || !M.marketIsOpen()) return false;
        const stock = M.ensure().stock || {};
        const best = (M.MARKET_ITEMS || [])
            .filter(item => SA.ITEMS[item.id] && (Number(stock[item.id]) || 0) > 0)
            .map(item => ({ id: item.id, price: M.dailyPrice(item.id), def: SA.giftDefinition(item.id) }))
            .filter(x => x.def && x.price <= spare - 12)
            .map(x => ({ ...x, score: SA.giftScore(person, x.def) }))
            .filter(x => x.score >= 4)
            .sort((a, b) => b.score - a.score || a.price - b.price)[0];
        if (!best) { block("noGiftForSale", person.id); return false; }
        return !!action("buyGift", () => M.buyItem(best.id), { for: person.id, item: best.id, price: best.price, score: best.score });
    }
    function giftHostile(person, standing = 0) {
        if (!person || busy()) return false;
        const rel = person.playerRelation || {};
        const hostile = (Number(rel.affinity) || 0) < 0 || (Number(rel.trust) || 0) < 0 || Number(standing) < 0;
        if (!hostile || day() - (giftDays.get(person.id) ?? -99) < 3) return false;
        if (S.SocialActions.actionCooldownRemaining(person, "gift") > 0) return false;
        const spare = tokens() - moneyNeeded();
        const options = S.SocialActions.availableGifts(person)
            .filter(g => !String(g.id).startsWith("drugWater:"))
            .filter(g => g.id !== "tokens" || spare >= 15)
            .filter(g => !["food", "water"].includes(g.id) || (g.id === "food" ? S.Economy.supply("foodRations") : S.Economy.supply("waterFlasks")) > 1)
            .map(g => ({ g, def: S.SocialActions.giftDefinition(g.id) }))
            .filter(x => x.def)
            .map(x => ({ ...x, score: S.SocialActions.giftScore(person, x.def) }))
            .filter(x => x.score >= 2)
            .sort((a, b) => b.score - a.score);
        if (!options.length) { block("noGoodGift", person.id); shopForGift(person, spare); return false; }
        const best = options[0];
        giftDays.set(person.id, day());
        const before = { affinity: Number(rel.affinity) || 0, trust: Number(rel.trust) || 0 };
        const r = action("giftBoss", () => S.SocialActions.resolveGift(person, best.g.id), { to: person.id, gift: best.g.id, score: best.score, before });
        return !!r;
    }
    return { giftHostile, keepRoomForWater, careReserve, payBills, oddJob, freeTimeWork, moneyNeeded, rentDueSoon, evictionDaysLeft };
}
