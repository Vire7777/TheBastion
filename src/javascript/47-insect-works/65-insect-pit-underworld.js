"use strict";
/* v0.2.078: the existing insect pit is a minor mafia holding, run by a real
 * subordinate below the deputy. Keep the hidden pit, current bets, boss,
 * social graph, NPC wallets and one shared underworld treasury. */
setup.UnderworldInsectPit = setup.UnderworldInsectPit || {};
(function (I) {
    const U = setup.UnderworldCareer;
    const S = setup.UnderworldSociety;
    const E = setup.UnderworldEthos;
    const n = x => Math.max(0, Math.floor(Number(x) || 0));
    const hash = x => Math.abs(setup.Utils.stringHash(String(x)));
    const alive = p => U.adult(p) && !p.state?.departedFromBastion && !p.state?.expeditionAwayId;
    const label = (key, values) => setup.t("insect078." + key, values || {});
    const wallet = p => setup.SocialActions.ensureProfile(p);
    I.state = function () {
        const state = setup.PlayerState.ensureObject("underworldInsectPit078", {
            version: 1, managerId: null, lastCrowdSession: 0, lastObservedSession: 0,
            involvementKnown: false, lastAuditSession: 0, games: 0, grossStakes: 0,
            actualPaid: 0, managerCuts: 0, unpaid: 0, paidArrears: 0,
            npcWagers: 0, records: [], nextSerial: 0, lastOutcome: null
        });
        for (const key of ["games", "grossStakes", "actualPaid", "managerCuts", "unpaid", "paidArrears", "npcWagers", "lastCrowdSession", "lastObservedSession", "lastAuditSession", "nextSerial"]) {
            state[key] = n(state[key]);
        }
        if (!Array.isArray(state.records)) state.records = [];
        state.records = state.records.slice(-16);
        state.version = 1;
        return state;
    };
    I.eligible = function () {
        const crew = S.staff();
        const deputyId = S.state().deputyId;
        const boss = U.boss();
        return crew.filter(p => alive(p) && p.id !== deputyId && p.id !== boss?.id);
    };
    I.manager = function () {
        const state = I.state();
        const people = I.eligible();
        const current = people.find(p => p.id === state.managerId);
        if (current) return current;
        const chosen = people.slice().sort((a, b) => hash("pit078:" + a.id) - hash("pit078:" + b.id)
            || String(a.id).localeCompare(String(b.id)))[0];
        state.managerId = chosen ? chosen.id : null;
        return chosen || null;
    };
    I.session = () => setup.InsectWorks.pitSessionDay();
    // Use only the read-only closure check in world-time hooks. The separate
    // serial-killer scene opener has side effects and belongs to the pit UI.
    I.closed = () => Boolean(setup.SerialKiller &&
        setup.SerialKiller.isVenueClosed("insectPit"));
    I.present = function () {
        const manager = I.manager();
        const session = I.session();
        return Boolean(session && !I.closed() && manager && manager.state?.insectPitShift078 === session
            && Number(manager.state.currentLocation) === 5
            && manager.state.currentVenue === "insectPit");
    };
    I.known = () => I.state().involvementKnown || E.exSmuggler() || E.introduced()
        || ["member", "leader", "exiled"].includes(U.ensure().status);
    I.emit = function (type, people, truth, visible) {
        if (!setup.EventLedger) return null;
        const state = I.state();
        return setup.EventLedger.emit({
            id: "underworldPit078:" + (++state.nextSerial), source: "underworldInsectPit078",
            family: "underworldSociety", threadId: "underworldPit078", type,
            actorIds: (people || []).filter(Boolean).map(p => p.id || p),
            witnessIds: visible ? (people || []).filter(Boolean).map(p => p.id || p) : [],
            knownTo: visible ? ["player"] : [], locationId: 5, truth: truth || {}
        });
    };
    I.log = function (type, amount, person) {
        const state = I.state();
        state.records.push({ day: U.day(), type, amount: n(amount), personId: person?.id || null });
        state.records = state.records.slice(-16);
    };
    // When the world time updates the NPC schedule, assign this actual gang
    // member's regular pit shift; drawing the UI never teleports anyone.
    setup.NPCScheduleHooks.register("underworld.pit078", 50, function () {

        const session = I.session();
        // After midnight the established lower-bar roster has priority.
        // The pit bookmaker attends only its evening portion (18:00-23:59).
        if (setup.WorldState.minuteOfDay() < 1080 || I.closed()) return;
        const manager = session && I.manager();
        if (!alive(manager) || !session || !setup.InsectWorks.pitOpen()) return;
        const severity = Math.max(n(manager.state?.illness?.severity), n(manager.state?.injury?.severity));
        if (severity >= 40) return;
        manager.state = manager.state || {};
        manager.state.currentLocation = 5;
        manager.state.currentVenue = "insectPit";
        manager.state.activity = "working";
        manager.state.insectPitShift078 = session;
        I.npcBets(session, manager);
        return;
    });
    // Actual adults who are already at the Insect Works place modest wagers
    // from their wallets. Do not generate visitors or tokens. One batch per
    // scheduled bout, regardless of how many times the screen refreshes.
    I.npcBets = function (session, manager) {
        const state = I.state();
        if (!session || I.closed() || state.lastCrowdSession === session) return 0;
        state.lastCrowdSession = session;
        const memberIds = new Set(S.staff().map(p => p.id));
        const candidates = setup.NPC.ensurePopulation().filter(p => alive(p)
            && p.id !== manager.id && !memberIds.has(p.id)
            && Number(p.state?.currentLocation) === 5);
        candidates.sort((a, b) => hash("pit078:audience:" + session + ":" + a.id)
            - hash("pit078:audience:" + session + ":" + b.id));
        let transferred = 0;
        for (const person of candidates.slice(0, 3)) {
            const account = wallet(person);
            const stake = Math.min(n(account.wallet), 1 + hash("pit078:stake:" + session + ":" + person.id) % 3);
            if (!stake) continue;
            account.wallet -= stake;
            S.state().treasury += stake;
            transferred += stake;
            // Some spectator wagers win. Payouts come from the same actual
            // treasury and are limited by its liquidity.
            if (hash("pit078:win:" + session + ":" + person.id) % 3 === 0) {
                const payout = Math.min(S.state().treasury, stake * 2);
                S.state().treasury -= payout;
                account.wallet += payout;
            }
        }
        state.npcWagers += transferred;
        if (transferred) I.log("audience", transferred, manager);
        return transferred;
    };
    I.acceptStake = function (stake) {
        const manager = I.manager();
        if (!manager) return false;
        S.state().treasury += n(stake);
        I.state().grossStakes += n(stake);
        return true;
    };
    I.refundStake = function (stake) {
        S.state().treasury = Math.max(0, S.state().treasury - n(stake));
        I.state().grossStakes = Math.max(0, I.state().grossStakes - n(stake));
    };
    // Mafia and two named backers are responsible for winnings. If they are
    // insolvent, the player obtains a real claim, not money conjured from air.
    I.payPayout = function (gross) {
        const due = n(gross);
        const manager = I.manager();
        if (!manager) return { paid: due, owed: 0, managed: false };
        let remainder = due;
        const gang = S.state();
        const fromGang = Math.min(remainder, gang.treasury);
        gang.treasury -= fromGang;
        remainder -= fromGang;
        for (const person of [manager, U.boss()]) {
            if (!remainder || !alive(person)) continue;
            const account = wallet(person);
            const paid = Math.min(remainder, n(account.wallet));
            account.wallet -= paid;
            remainder -= paid;
        }
        const paid = due - remainder;
        if (paid) setup.Economy.credit(paid);
        const state = I.state();
        state.actualPaid += paid;
        state.unpaid += remainder;
        if (remainder) I.emit("bookmakerCannotPay", [manager], { amount: remainder }, true);
        return { paid, owed: remainder, managed: true };
    };
    I.finishBet = function (stake, result) {
        const manager = I.manager();
        if (!manager) return;
        const state = I.state();
        state.games += 1;
        const profit = result.owed ? 0 : Math.max(0, n(stake) - n(result.paid));
        const commission = Math.min(S.state().treasury, Math.floor(profit / 4));
        if (commission) {
            S.state().treasury -= commission;
            wallet(manager).wallet += commission;
            state.managerCuts += commission;
        }
        I.log(result.owed ? "arrears" : "bout", stake, manager);
    };
    I.claimArrears = function () {
        const state = I.state();
        const manager = I.manager();
        if (!I.present() || !state.unpaid) return false;
        const fromGang = Math.min(state.unpaid, S.state().treasury);
        S.state().treasury -= fromGang;
        let amount = fromGang;
        let remainder = state.unpaid - fromGang;
        if (remainder && alive(manager)) {
            const account = wallet(manager);
            const fromManager = Math.min(n(account.wallet), remainder);
            account.wallet -= fromManager;
            amount += fromManager;
        }
        if (!amount) return false;
        state.unpaid -= amount;
        state.paidArrears += amount;
        setup.Economy.credit(amount);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        I.log("repayment", amount, manager);
        setup.InsectWorks.setResult("insect078.repaid", { amount, remain: state.unpaid }, "good");
        setup.InsectWorks.refreshPit();
        return true;
    };
    I.observe = function () {
        const state = I.state(), manager = I.manager(), session = I.session();
        if (!session || !I.present() || state.lastObservedSession === session || I.known()) return false;
        state.lastObservedSession = session;
        const result = setup.InteractionResolution.resolve(manager, {
            action: "insectPitMafiaClue078", context: "social", difficulty: 7,
            skills: ["observation", "streetwise", "appraisal"], randomRange: 8, threshold: 0, slope: 2
        });
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        if (result.success) {
            state.involvementKnown = true;
            if (setup.NPC.revealPublicName) setup.NPC.revealPublicName(manager);
            I.emit("identifiedBookmaker", [manager], { suspicion: "mafia" }, true);
        }
        setup.InsectWorks.setResult(result.success ? "insect078.observed" : "insect078.unseen",
            { name: U.name(manager) }, result.success ? "good" : "neutral");
        setup.InsectWorks.refreshPit();
        return true;
    };
    I.audit = function () {
        const state = I.state(), manager = I.manager(), session = I.session();
        const career = U.ensure();
        if (!I.present() || !manager || state.lastAuditSession === session
            || !(career.status === "leader" || (career.status === "member" && career.grade >= 3))) return false;
        state.lastAuditSession = session;
        const profile = S.state().gang[manager.id];
        const crooked = profile && profile.ambition > profile.loyalty;
        const result = setup.InteractionResolution.resolve(manager, {
            action: "underworldPitAccountAudit078", context: "social", difficulty: crooked ? 10 : 6,
            skills: ["observation", "appraisal", "streetwise", "persuasion"],
            randomRange: 8, threshold: 0, slope: 2
        });
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        if (result.success) {
            if (profile) profile.loyalty = Math.min(100, n(profile.loyalty) + 2);
            I.emit("bookmakerAudited", [manager], { accountsChecked: true, misconductSuspected: !!crooked }, true);
        } else if (profile) profile.resentment = Math.min(100, n(profile.resentment) + 3);
        setup.InsectWorks.setResult(result.success ? "insect078.auditGood" : "insect078.auditBad",
            { name: U.name(manager) }, result.success ? "good" : "neutral");
        setup.InsectWorks.refreshPit();
        return true;
    };
    I.render = function (wrapper) {
        const manager = I.manager();
        if (!I.session() || I.closed() || !manager || !I.present()) return;
        const state = I.state();
        const block = document.createElement("section");
        block.className = "insect-pit-mafia-management central-action-group";
        const title = document.createElement("h3");
        title.textContent = label("title");
        const text = document.createElement("p");
        text.textContent = I.known()
            ? label("revealed", { name: U.name(manager) })
            : label("unknown");
        block.append(title, text);
        if (!I.known() && state.lastObservedSession !== I.session()) {
            setup.InsectWorks.addButton(block, label("observe"), I.observe);
        }
        if (state.unpaid) {
            const debt = document.createElement("p");
            debt.textContent = label("debt", { amount: state.unpaid });
            block.appendChild(debt);
            setup.InsectWorks.addButton(block, label("claim"), I.claimArrears);
        }
        const career = U.ensure();
        if (I.known() && (career.status === "leader" || (career.status === "member" && career.grade >= 3))) {
            const p = document.createElement("p");
            p.textContent = label("accounts", { games: state.games, stakes: state.grossStakes, cuts: state.managerCuts });
            block.appendChild(p);
            if (state.lastAuditSession !== I.session()) setup.InsectWorks.addButton(block, label("audit"), I.audit);
        }
        wrapper.appendChild(block);
    };
})(setup.UnderworldInsectPit);
