"use strict";
/* v0.2.079: modest, persistent pit-management career for a mafia operator.
 * The real lower-ranking bookmaker remains the local owner.  A player of
 * intermediary rank can be appointed as his working supervisor, never as the
 * deputy who runs the prestigious high-town club. Materials, wages, stakes,
 * theft, bribes and fines move existing tokens only. NPCs are not spawned.
 */
setup.UnderworldPitManagement = setup.UnderworldPitManagement || {};
(function (M) {
    const I = setup.UnderworldInsectPit;
    const U = setup.UnderworldCareer;
    const S = setup.UnderworldSociety;
    const W = setup.InsectWorks;
    const H = setup.Housing;
    const n = (v, hi = 999999) => Math.max(0, Math.min(hi, Math.floor(Number(v) || 0)));
    const hash = v => Math.abs(setup.Utils.stringHash(String(v)));
    const day = () => U.day();
    const txt = (key, values) => setup.t("insect079." + key, values || {});
    const alive = p => U.adult(p) && !p.state?.departedFromBastion && !p.state?.expeditionAwayId;
    const money = () => S.state().treasury;
    const wallet = p => setup.SocialActions.ensureProfile(p);
    const upgrades = Object.freeze({
        benches: { max: 2, price: 8, needs: { planks: 2, nails: 3 } },
        cages: { max: 2, price: 10, needs: { metalPlates: 1, cable: 2 } },
        curtains: { max: 2, price: 12, needs: { thickCloth: 2, planks: 1 } },
        care: { max: 2, price: 9, needs: { thickCloth: 1, planks: 2 } }
    });
    const policies = ["discreet", "balanced", "spectacle"];
    const materials = ["planks", "nails", "metalPlates", "cable", "thickCloth"];
    M.UPGRADES = upgrades;
    M.state = function () {
        const st = setup.PlayerState.ensureObject("underworldPitManagement079", {
            version: 1, assigned: false, requestSession: 0, policy: "balanced", lastPolicyDay: 0,
            levels: { benches: 0, cages: 0, curtains: 0, care: 0 }, warehouse: {}, carried: {},
            orders: [], orderSerial: 0, lastOrderDay: 0, lastImproveDay: 0,
            caretakerId: null, guardId: null, lastHireDay: 0, lastWagesSession: 0,
            lastOperationSession: 0, lastExtraBetsSession: 0, lastEventSession: 0,
            lastRigSession: 0, lastExtraSessionWagers: 0, heat: 0, closures: 0, closureUntil: 0, incidents: 0,
            wages: 0, improvements: 0, materialsBought: 0, courierFees: 0,
            extraWagers: 0, totalStolen: 0, totalFines: 0,
            pending: null, lastResult: null, history: [], serial: 0
        });
        for (const key of ["levels", "warehouse", "carried"]) {
            if (!st[key] || typeof st[key] !== "object" || Array.isArray(st[key])) st[key] = {};
        }
        // Older pit upgrades, warehouse and unclaimed courier deliveries used
        // wire as a construction material; its new ID is cable.
        setup.Items.normalizeConstructionStock(st.warehouse);
        setup.Items.normalizeConstructionStock(st.carried);
        for (const id of Object.keys(upgrades)) st.levels[id] = n(st.levels[id], 2);
        if (!policies.includes(st.policy)) st.policy = "balanced";
        if (!Array.isArray(st.orders)) st.orders = [];
        st.orders = st.orders.filter(o => o && typeof o === "object").slice(-8);
        for (const order of st.orders) {
            const alias = setup.Items.MATERIAL_ALIASES[order.item];
            if (alias) order.item = alias.id;
        }

        if (!Array.isArray(st.history)) st.history = [];
        st.history = st.history.slice(-14);
        for (const f of ["heat", "closures", "closureUntil", "lastOperationSession", "lastExtraBetsSession", "lastWagesSession", "lastEventSession", "lastRigSession"]) st[f] = n(st[f], f === "heat" ? 100 : 999999);
        st.version = 1;
        return st;
    };
    M.manager = () => I.manager();
    M.closed = () => day() <= M.state().closureUntil;
    const originalClosed = I.closed;
    I.closed = function () { return originalClosed.call(this) || M.closed(); };
    M.role = function () {
        const c = U.ensure();
        return c.status === "member" && c.grade >= 2 && c.grade <= 3;
    };
    M.isAtPit = () => Number(setup.WorldState.locationId()) === 5 && State.passage === "BastionInsectFightPit";
    M.canSupervise = () => M.role() && M.state().assigned && M.isAtPit() && I.present() && !M.closed();
    M.allowed = () => M.role() && M.state().assigned;
    M.result = function (key, values, tone = "neutral") {
        const outcome = { key, values: values || {}, tone };
        M.state().lastResult = outcome;
        if (setup.ActionResults?.note && setup.ActionResults.note({
            key: "insect079." + key, values: outcome.values, tone,
            _actionResultNoLedger318: true
        }, "UnderworldPitManagement079")) outcome._actionModal318 = true;
        if (M.isAtPit()) W.refreshPit();
    };
    M.event = function (kind, people, values, witnessed = false) {
        const st = M.state();
        const ids = (people || []).filter(Boolean).map(p => p.id || p);
        st.history.push({ day: day(), kind, ids, values: values || {} });
        st.history = st.history.slice(-14);
        if (setup.EventLedger) setup.EventLedger.emit({
            id: "insect079:" + (++st.serial), source: "underworldPitManagement079",
            family: "underworldSociety", threadId: "underworldPit079", type: kind,
            actorIds: ids, witnessIds: witnessed ? ids : [], knownTo: witnessed ? ["player"] : [],
            locationId: 5, truth: values || {}
        });
    };
    M.advance = minutes => setup.GameTime.advance(minutes, { source: "social", spontaneousOpportunity: false });
    M.requestPost = function () {
        const st = M.state(), manager = M.manager();
        if (!M.role() || st.assigned || !M.isAtPit() || !I.present() || st.requestSession === I.session()) return false;
        st.requestSession = I.session();
        const result = setup.InteractionResolution.resolve(manager, {
            action: "underworld079PitPost", context: "social", difficulty: 9,
            skills: ["persuasion", "streetwise", "appraisal"], randomRange: 9, threshold: 0, slope: 2
        });
        if (result.success) {
            st.assigned = true;
            M.event("pitPostAccepted", [manager], { grade: U.ensure().grade }, true);
        } else if (setup.SocialActions?.changeRelation) {
            setup.SocialActions.changeRelation(manager, { respect: -1 });
        }
        M.advance(30);
        M.result(result.success ? "accepted" : "refused", { name: U.name(manager) }, result.success ? "good" : "bad");
        return true;
    };
    M.setPolicy = function (policy) {
        const st = M.state();
        if (!M.canSupervise() || !policies.includes(policy) || policy === st.policy || st.lastPolicyDay === day()) return false;
        st.policy = policy;
        st.lastPolicyDay = day();
        M.event("pitPolicyChanged", [M.manager()], { policy }, true);
        M.advance(15);
        M.result("policyResult", { policy: txt("policy." + policy) }, "neutral");
        return true;
    };
    M.candidate = function (role) {
        if (!["caretaker", "guard"].includes(role)) return null;
        const st = M.state();
        const current = st[role + "Id"] && U.person(st[role + "Id"]);
        if (alive(current)) return current;
        st[role + "Id"] = null;
        const manager = M.manager(), deputyId = S.state().deputyId;
        const people = (role === "caretaker" ? setup.NPC.ensurePopulation() : S.staff())
            .filter(p => alive(p) && p.id !== manager?.id && p.id !== U.boss()?.id
                && p.id !== deputyId && p.id !== st.caretakerId && p.id !== st.guardId
                && n(p.state?.injury?.severity) < 40 && n(p.state?.illness?.severity) < 40
                && (role !== "caretaker" || p.occupation === "insectKeeper"));
        people.sort((a, b) => hash("pit079:" + role + ":" + a.id) - hash("pit079:" + role + ":" + b.id));
        return people[0] || null;
    };
    M.active = role => {
        const p = U.person(M.state()[role + "Id"]);
        return alive(p) && n(p.state?.injury?.severity) < 40 ? p : null;
    };
    M.hire = function (role) {
        const st = M.state(), p = M.candidate(role), cost = role === "guard" ? 5 : 4;
        if (!M.canSupervise() || !p || !["caretaker", "guard"].includes(role)
            || st[role + "Id"] || st.lastHireDay === day() || money() < cost) return false;
        S.state().treasury -= cost;
        wallet(p).wallet += cost;
        st[role + "Id"] = p.id;
        st.lastHireDay = day();
        p.state = p.state || {};
        p.state.pitContract079 = { role, since: day() };
        M.event("pitWorkerHired", [M.manager(), p], { role, bonus: cost }, true);
        M.advance(30);
        M.result("hired", { name: U.name(p) }, "good");
        return true;
    };
    M.dismiss = function (role) {
        const st = M.state(), p = M.active(role);
        if (!M.canSupervise() || !p || st.lastHireDay === day()) return false;
        st[role + "Id"] = null;
        st.lastHireDay = day();
        if (p.state) delete p.state.pitContract079;
        setup.SocialActions.changeRelation(p, { resentment: 4, trust: -2 });
        M.event("pitWorkerDismissed", [p], { role }, true);
        M.advance(15);
        M.result("dismissed", { name: U.name(p) });
        return true;
    };
    M.need = function (id) {
        const def = upgrades[id];
        if (!def) return null;
        const level = M.state().levels[id];
        return Object.fromEntries(Object.entries(def.needs).map(([item, qty]) => [item, qty + level]));
    };
    M.needText = function (id) {
        return Object.entries(M.need(id) || {}).map(([item, qty]) =>
            H.materialName(item) + " " + n(M.state().warehouse[item]) + "/" + qty).join(" · ");
    };
    M.cost = id => upgrades[id] ? upgrades[id].price + M.state().levels[id] * 7 : Infinity;
    M.canImprove = function (id) {
        const st = M.state(), def = upgrades[id], req = M.need(id);
        return Boolean(M.canSupervise() && def && st.levels[id] < def.max
            && st.lastImproveDay !== day() && money() >= M.cost(id)
            && Object.entries(req).every(([item, qty]) => n(st.warehouse[item]) >= qty));
    };
    M.improve = function (id) {
        if (!M.canImprove(id)) return false;
        const st = M.state(), cost = M.cost(id);
        for (const [item, qty] of Object.entries(M.need(id))) st.warehouse[item] -= qty;
        S.state().treasury -= cost;
        st.levels[id]++;
        st.improvements++;
        st.lastImproveDay = day();
        M.event("pitImproved", [M.manager()], { id, level: st.levels[id], cost }, true);
        M.advance(45);
        M.result("improved", { name: txt("upgrade." + id), level: st.levels[id] }, "good");
        return true;
    };
    M.capacity = () => Object.values(M.state().carried).reduce((sum, amount) => sum + n(amount), 0);
    M.source = function (item) {
        const def = H.MATERIALS[item];
        if (!def) return null;
        return ["market", "workshops"].filter(s => def.sources.includes(s))
            .map(s => ({ source: s, price: H.materialPrice(item, s), available: n(H.sourceStock(s)[item]) }))
            .filter(o => o.price && o.available).sort((a, b) => a.price - b.price)[0] || null;
    };
    M.canBuy = function (item, source) {
        return Boolean(M.allowed() && materials.includes(item) && ["market", "workshops"].includes(source)
            && H.MATERIALS[item]?.sources?.includes(source)
            && Number(setup.WorldState.locationId()) === H.materialSourceLocationId(source)
            && H.materialSourceIsOpen(source)
            && M.capacity() < 7 && n(H.sourceStock(source)[item]) > 0
            && H.materialPrice(item, source) > 0 && money() >= H.materialPrice(item, source));
    };
    M.purchase = function (item, source) {
        if (!M.canBuy(item, source)) return false;
        const st = M.state(), cost = H.materialPrice(item, source);
        H.sourceStock(source)[item]--;
        S.state().treasury -= cost;
        st.carried[item] = n(st.carried[item]) + 1;
        st.materialsBought++;
        const seller = setup.NPC.ensurePopulation().find(p => alive(p)
            && Number(p.workLocation) === H.materialSourceLocationId(source)
            && ["vendor", "merchant", "artisan", "worker"].includes(p.occupation))
            || setup.NPC.ensurePopulation().find(p => alive(p) && Number(p.workLocation) === H.materialSourceLocationId(source));
        if (seller) wallet(seller).wallet += cost;
        M.event("pitMaterialBought", [seller], { item, cost, source }, true);
        M.advance(30);
        return true;
    };
    M.deliver = function () {
        const st = M.state();
        if (!M.allowed() || !M.isAtPit() || !M.capacity()) return false;
        for (const [item, qty] of Object.entries(st.carried)) st.warehouse[item] = n(st.warehouse[item]) + n(qty);
        st.carried = {};
        M.event("pitMaterialDelivered", [M.manager()], {}, true);
        M.advance(15);
        M.result("delivered", {}, "good");
        return true;
    };
    M.courier = function () {
        const manager = M.manager(), deputy = S.state().deputyId;
        return S.staff().filter(p => alive(p) && p.id !== manager?.id && p.id !== deputy
            && p.id !== U.boss()?.id && p.id !== M.state().guardId)
            .sort((a, b) => hash("pit079:courier:" + a.id) - hash("pit079:courier:" + b.id))[0] || null;
    };
    M.delegate = function (item) {
        const st = M.state(), offer = M.source(item), courier = M.courier();
        if (!M.canSupervise() || !materials.includes(item) || !offer || !courier
            || st.lastOrderDay === day() || st.orders.length >= 4) return false;
        const fee = 3 + Math.ceil(offer.price * .3);
        if (money() < fee + offer.price || !n(H.sourceStock(offer.source)[item])) return false;
        H.sourceStock(offer.source)[item]--;
        S.state().treasury -= fee + offer.price;
        wallet(courier).wallet += fee;
        const seller = setup.NPC.ensurePopulation().find(p => alive(p)
            && Number(p.workLocation) === H.materialSourceLocationId(offer.source)
            && ["vendor", "merchant", "artisan", "worker"].includes(p.occupation))
            || setup.NPC.ensurePopulation().find(p => alive(p) && Number(p.workLocation) === H.materialSourceLocationId(offer.source));
        if (seller) wallet(seller).wallet += offer.price;
        st.orders.push({ id: ++st.orderSerial, item, day: day(), eta: day() + 2,
            courierId: courier.id, cost: offer.price, fee, delivered: false });
        st.lastOrderDay = day();
        st.courierFees += fee;
        M.event("pitCourierHired", [courier, seller], { item, cost: offer.price, fee }, true);
        M.advance(15);
        M.result("ordered", { name: H.materialName(item) }, "good");
        return true;
    };
    M.settleOrders = function () {
        const st = M.state();
        for (const order of st.orders) {
            if (order.delivered || day() < order.eta) continue;
            order.delivered = true;
            const courier = U.person(order.courierId);
            const failed = !alive(courier) || (st.heat >= 70 && hash("pit079:intercept:" + order.id + ":" + order.eta) % 5 === 0);
            if (!failed) st.warehouse[order.item] = n(st.warehouse[order.item]) + 1;
            M.event(failed ? "pitDeliveryLost" : "pitDeliveryArrived", [courier],
                { item: order.item, eta: order.eta }, false);
        }
        st.orders = st.orders.filter(o => !o.delivered && day() - o.day <= 12).slice(-8);
    };
    M.wages = function (session) {
        const st = M.state();
        if (st.lastWagesSession === session) return 0;
        st.lastWagesSession = session;
        let total = 0;
        for (const role of ["caretaker", "guard"]) {
            const person = M.active(role);
            if (!person) continue;
            const cost = role === "caretaker" ? 2 : 3;
            if (money() >= cost) {
                S.state().treasury -= cost;
                wallet(person).wallet += cost;
                total += cost;
            } else {
                person.state = person.state || {};
                person.state.pitUnpaid079 = n(person.state.pitUnpaid079) + 1;
                if (person.state.pitUnpaid079 >= 3) {
                    st[role + "Id"] = null;
                    delete person.state.pitContract079;
                    M.event("pitWorkerQuit", [person], { role }, false);
                }
            }
        }
        st.wages += total;
        return total;
    };
    M.spectators = manager => setup.NPC.ensurePopulation().filter(p => alive(p)
        && p.id !== manager?.id && Number(p.state?.currentLocation) === 5
        && !S.staff().some(member => member.id === p.id))
        .sort((a, b) => hash("pit079:crowd:" + I.session() + ":" + a.id) - hash("pit079:crowd:" + I.session() + ":" + b.id));
    // Preserve the existing bookmaker's first three wagers; expansion adds
    // more bets only from other ALREADY PRESENT adults with actual wallets.
    const previousCrowd = I.npcBets;
    I.npcBets = function (session, manager) {
        const was = I.state().lastCrowdSession;
        const original = previousCrowd.call(this, session, manager);
        const st = M.state();
        if (was === session || !session || M.closed() || st.lastExtraBetsSession === session) return original;
        st.lastExtraBetsSession = session;
        st.lastExtraSessionWagers = 0;
        const count = Math.min(4, st.levels.benches + (st.policy === "spectacle" ? 2 : st.policy === "balanced" ? 1 : 0));
        if (!count) return original;
        let additional = 0;
        const spectators = M.spectators(manager);
        const originalThree = new Set(spectators.slice().sort((a, b) =>
            hash("pit078:audience:" + session + ":" + a.id)
            - hash("pit078:audience:" + session + ":" + b.id)).slice(0, 3).map(p => p.id));
        for (const person of spectators.filter(p => !originalThree.has(p.id)).slice(0, count)) {
            const account = wallet(person);
            const stake = Math.min(n(account.wallet), 1 + hash("pit079:wager:" + session + ":" + person.id) % (2 + st.levels.benches));
            if (!stake) continue;
            account.wallet -= stake;
            S.state().treasury += stake;
            additional += stake;
            if (hash("pit079:payout:" + session + ":" + person.id) % 4 === 0) {
                const win = Math.min(money(), stake * 2);
                S.state().treasury -= win;
                account.wallet += win;
            }
        }
        st.extraWagers += additional;
        st.lastExtraSessionWagers = additional;
        I.state().npcWagers += additional;
        if (additional) M.event("pitExpandedCrowd", [manager], { wagers: additional }, false);
        return original + additional;
    };
    M.operate = function (session) {
        const st = M.state();
        if (!session || st.lastOperationSession === session || M.closed()) return false;
        st.lastOperationSession = session;
        M.wages(session);
        // Security/cages/medical care materially reduce incidents; spectacle
        // makes richer evenings but attracts guards and encourages cheating.
        const safety = st.levels.cages * 9 + st.levels.care * 6
            + (M.active("guard") ? 14 : 0) + (M.active("caretaker") ? 8 : 0);
        const risky = st.policy === "spectacle" ? 22 : st.policy === "discreet" ? -10 : 0;
        st.heat = n(st.heat + (st.policy === "spectacle" ? 9 : st.policy === "balanced" ? 3 : -5)
            + Math.floor(n(st.lastExtraSessionWagers) / 8) - st.levels.curtains * 4, 100);
        if (st.heat > 55 && setup.GamingManagement) {
            const g = setup.GamingManagement.state();
            g.heat = n(g.heat + Math.max(1, Math.floor(st.heat / 35)), 100);
            if (st.heat >= 72) g.councilTension = n(g.councilTension + 2, 100);
        }
        const roll = hash("pit079:event:" + session + ":" + st.policy) % 100;
        const threshold = Math.max(4, Math.min(65, 23 + risky - Math.floor(safety / 2)));
        if (roll >= threshold) return true;
        const spectators = M.spectators(M.manager());
        const selected = spectators[hash("pit079:person:" + session) % Math.max(1, spectators.length)] || M.manager();
        const kind = roll % 4 === 0 ? "brawl" : roll % 4 === 1 ? "escape" : roll % 4 === 2 ? "missing" : "inspection";
        st.incidents++;
        st.lastEventSession = session;
        if (kind === "brawl" && selected) {
            selected.state = selected.state || {};
            selected.state.injury = { type: "assault", severity: n(8 + Math.floor((40 - safety) / 5), 40),
                remainingMinutes: 700, source: "pit079Brawl" };
            st.heat = n(st.heat + 8, 100);
            S.relativeImpact(selected, 5, "pit079Brawl");
        } else if (kind === "escape") {
            st.heat = n(st.heat + 5, 100);
        } else if (kind === "missing") {
            const amount = Math.min(money(), 2 + (hash("pit079:steal:" + session) % 5));
            if (amount > 0 && alive(M.manager())) {
                S.state().treasury -= amount;
                wallet(M.manager()).wallet += amount;
                st.totalStolen += amount;
            }
        } else {
            st.heat = n(st.heat + 13, 100);
            if (setup.GamingManagement) {
                const g = setup.GamingManagement.state();
                g.councilTension = n(g.councilTension + 4, 100);
            }
        }
        st.pending = { kind, session, personId: selected?.id || null, handled: false };
        M.event("pit" + kind, [selected, M.manager()], { policy: st.policy }, false);
        // State continues moving if player is not there. A manager may attend
        // to an unresolved incident at the next meeting, but not forever.
        return true;
    };
    M.raid = function () {
        const st = M.state(), g = setup.GamingManagement?.state();
        if (M.closed() || st.heat < 68 || !g || g.councilTension < 28) return false;
        const risk = Math.min(80, 14 + Math.floor(st.heat / 3) + Math.floor(g.councilTension / 7) - st.levels.curtains * 11);
        if (hash("pit079:raid:" + day() + ":" + st.heat) % 100 >= risk) return false;
        st.closureUntil = day() + 3;
        st.closures++;
        const fine = Math.min(money(), 6 + 4 * st.closures);
        S.state().treasury -= fine;
        st.totalFines += fine;
        const official = S.official();
        if (alive(official)) wallet(official).wallet += fine;
        st.heat = n(st.heat - 23, 100);
        g.councilTension = n(g.councilTension + 5, 100);
        M.event("pitRaidAndClosure", [official, M.manager()], { fine, until: st.closureUntil }, false);
        st.pending = { kind: "raid", session: I.session(), personId: official?.id || null, handled: true };
        return true;
    };
    M.tick = function () {
        M.settleOrders();
        const session = I.session();
        if (!session || M.closed() || !I.present()) return;
        M.operate(session);
        M.raid();
    };
    setup.NPCScheduleHooks.register("underworld.pitManagement079", 60, function () {

        M.tick();
        return;
    });
    M.decide = function (action) {
        const st = M.state(), incident = st.pending;
        if (!M.canSupervise() || !incident || incident.handled || day() > incident.session + 6
            || !["appease", "compensate", "discipline", "ignore"].includes(action)) return false;
        const person = U.person(incident.personId);
        if (action === "compensate") {
            if (money() < 4 || !alive(person)) return false;
            S.state().treasury -= 4;
            wallet(person).wallet += 4;
            setup.SocialActions.changeRelation(person, { trust: 4, resentment: -3 });
            st.heat = n(st.heat - 4, 100);
        } else if (action === "appease") {
            const r = setup.InteractionResolution.resolve(person || M.manager(), {
                action: "pit079IncidentMediation", context: "social", difficulty: 9,
                skills: ["persuasion", "streetwise", "observation"], randomRange: 8, threshold: 0, slope: 2
            });
            st.heat = n(st.heat + (r.success ? -7 : 5), 100);
            if (alive(person)) setup.SocialActions.changeRelation(person, r.success ? { trust: 2 } : { resentment: 4 });
        } else if (action === "discipline") {
            st.heat = n(st.heat + 4, 100);
            if (alive(person)) setup.SocialActions.changeRelation(person, { resentment: 7, trust: -5 });
        } else {
            st.heat = n(st.heat + 6, 100);
        }
        incident.handled = true;
        M.event("pitIncidentResolved", [person, M.manager()], { kind: incident.kind, action }, true);
        M.advance(30);
        M.result("decision", { name: txt("action." + action) });
        return true;
    };
    M.rig = function (side) {
        const st = M.state();
        if (!M.canSupervise() || !["left", "right"].includes(side) || st.lastRigSession === I.session() || money() < 5) return false;
        const bout = W.ensureBout();
        const keeper = M.active("caretaker") || setup.InsectWorks.insectKeepers().find(alive);
        if (!bout || !keeper) return false;
        S.state().treasury -= 5;
        wallet(keeper).wallet += 5;
        bout.rigged = true;
        bout.riggedSide = side;
        st.lastRigSession = I.session();
        st.heat = n(st.heat + 17, 100);
        M.event("pitResultFixed", [keeper, M.manager()], { bout: bout.id, side, fee: 5 }, true);
        M.advance(30);
        M.result("fixed", {}, "neutral");
        return true;
    };
    M.displayText = function (parent, value) {
        const p = document.createElement("p");
        p.textContent = value;
        parent.appendChild(p);
        return p;
    };
    M.button = (node, key, fn, disabled) => W.addButton(node, txt(key), fn, { disabled: !!disabled });
    M.render = function (parent) {
        if (!I.present() || M.closed()) return;
        const st = M.state(), manager = M.manager();
        if (!I.known() && !M.role()) return;
        const card = document.createElement("section");
        card.className = "insect-pit-operations079 central-action-group";
        const heading = document.createElement("h3");
        heading.textContent = txt("title");
        card.appendChild(heading);
        if (!M.role()) {
            M.displayText(card, txt("npcRuns", { name: U.name(manager) }));
            parent.appendChild(card);
            return;
        }
        if (!st.assigned) {
            M.displayText(card, txt("offer", { name: U.name(manager) }));
            M.button(card, "request", M.requestPost, st.requestSession === I.session());
            parent.appendChild(card);
            return;
        }
        M.displayText(card, txt("summary", { name: U.name(manager), treasury: money(), heat: st.heat,
            wages: st.wages, incident: st.incidents, policy: txt("policy." + st.policy) }));
        M.displayText(card, txt("employees", { caretaker: U.name(M.active("caretaker")), guard: U.name(M.active("guard")) }));
        const policiesRow = document.createElement("div");
        policiesRow.className = "central-inline-actions";
        for (const policy of policies) M.button(policiesRow, "select." + policy, () => M.setPolicy(policy),
            st.policy === policy || st.lastPolicyDay === day());
        card.appendChild(policiesRow);
        for (const role of ["caretaker", "guard"]) {
            const hired = M.active(role);
            M.button(card, hired ? "dismiss." + role : "hire." + role,
                () => hired ? M.dismiss(role) : M.hire(role), st.lastHireDay === day()
                    || (!hired && (!M.candidate(role) || money() < (role === "guard" ? 5 : 4))));
        }
        for (const id of Object.keys(upgrades)) {
            const row = document.createElement("div");
            row.className = "insect-pit-improvement079";
            M.displayText(row, txt("upgradeRow", { name: txt("upgrade." + id), level: st.levels[id],
                max: upgrades[id].max, cost: M.cost(id), materials: M.needText(id) }));
            if (st.levels[id] < upgrades[id].max) M.button(row, "improve", () => M.improve(id), !M.canImprove(id));
            card.appendChild(row);
        }
        M.displayText(card, txt("stocks", { items: materials.map(item => H.materialName(item) + ": " + n(st.warehouse[item])).join(" · ") }));
        if (M.capacity()) M.button(card, "deliver", M.deliver, false);
        for (const item of materials) {
            const offer = M.source(item);
            if (!offer) continue;
            M.button(card, "order", () => M.delegate(item), st.lastOrderDay === day() || money() < offer.price + 3 + Math.ceil(offer.price * .3));
            M.displayText(card, txt("orderItem", { item: H.materialName(item), cost: offer.price + 3 + Math.ceil(offer.price * .3) }));
        }
        if (st.orders.length) M.displayText(card, txt("outstanding", { count: st.orders.length }));
        const bout = W.ensureBout();
        if (bout && st.lastRigSession !== I.session()) {
            M.button(card, "fixLeft", () => M.rig("left"), money() < 5);
            M.button(card, "fixRight", () => M.rig("right"), money() < 5);
        }
        if (st.pending && !st.pending.handled && day() <= st.pending.session + 6) {
            M.displayText(card, txt("incident." + st.pending.kind));
            for (const action of ["appease", "compensate", "discipline", "ignore"])
                M.button(card, "action." + action, () => M.decide(action), action === "compensate" && money() < 4);
        }
        if (st.lastResult && !setup.ActionResults?.shouldHideInline(st.lastResult))
            M.displayText(card, txt(st.lastResult.key, st.lastResult.values));
        parent.appendChild(card);
    };
    M.renderShop = function (container, source) {
        if (!M.allowed() || !["market", "workshops"].includes(source)
            || Number(setup.WorldState.locationId()) !== H.materialSourceLocationId(source)) return;
        const card = document.createElement("section");
        card.className = "insect-pit-shop079 central-action-group";
        const title = document.createElement("h3");
        title.textContent = txt("shopTitle");
        card.appendChild(title);
        M.displayText(card, txt("shopWallet", { treasury: money(), carried: M.capacity() }));
        for (const item of materials) {
            if (!H.MATERIALS[item]?.sources?.includes(source)) continue;
            const stock = n(H.sourceStock(source)[item]);
            const cost = H.materialPrice(item, source);
            const line = document.createElement("div");
            line.className = "central-inline-actions";
            M.displayText(line, txt("shopItem", { name: H.materialName(item), stock, cost }));
            M.button(line, "buy", () => {
                if (!M.purchase(item, source)) return;
                H.refreshMaterialSource(source);
            }, !M.canBuy(item, source));
            card.appendChild(line);
        }
        container.appendChild(card);
    };
    const previousPitRender = I.render;
    I.render = function (wrapper) {
        previousPitRender.call(this, wrapper);
        M.render(wrapper);
    };
})(setup.UnderworldPitManagement);
