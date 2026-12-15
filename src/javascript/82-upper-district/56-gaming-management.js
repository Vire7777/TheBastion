"use strict";
/* v0.2.075 — the ONE existing Upper District gaming house has a real operating
 * ledger, playable roulette, real paid employees and political consequences.
 * No money is generated from a simulated bet: all NPC wagers and payouts move
 * between their saved wallets and the already-existing underworld treasury.
 * Management belongs to the player only while serving as right hand.
 */
setup.GamingManagement = setup.GamingManagement || {};
(function (G) {
    const U = setup.UnderworldCareer;
    const S = setup.UnderworldSociety;
    const V = setup.UnderworldVenues;
    const day = () => U.day();
    const clamp = (n, a, b) => Math.max(a, Math.min(b, Number(n) || 0));
    const integer = (n, a, b) => Math.floor(clamp(n, a, b));
    const hash = v => Math.abs(setup.Utils.stringHash(String(v)));
    const alive = p => U.adult(p) && p.alive !== false && !p.state?.departedFromBastion && !p.state?.expeditionAwayId;
    const label = (id, args) => setup.t("underworld075." + id, args || {});
    const kinds = ["roulette", "cards", "bones"];
    const limit = Object.freeze({ roulette: 4, cards: 4, bones: 4 });
    const cost = Object.freeze({ roulette: 17, cards: 12, bones: 10, lounge: 11, oversight: 9 });
    G.state = function () {
        const g = setup.PlayerState.ensureObject("underworldGaming075", {
            version: 1, lastDay: 0, tables: { roulette: 0, cards: 1, bones: 1 },
            open: { roulette: 0, cards: 1, bones: 1 },
            lounge: 0, oversight: 0, policy: "balanced", guardIds: [],
            heat: 0, councilTension: 0, bossPressure: 0, inspectionUntil: 0,
            visits: 0, grossWagers: 0, grossPayouts: 0, totalWages: 0,
            lifetimeNet: 0, lastNight: null, history: [], serial: 0,
            lastInvestment: {}, lastAllocation: {}, lastPolicyDay: 0, lastHireDay: 0,
            lastCouncilSignalDay: 0
        });
        for (const field of ["tables", "open", "lastInvestment", "lastAllocation"])
            if (!g[field] || typeof g[field] !== "object" || Array.isArray(g[field])) g[field] = {};
        for (const kind of kinds) {
            g.tables[kind] = integer(g.tables[kind], kind === "roulette" ? 0 : 1, limit[kind]);
            g.open[kind] = integer(g.open[kind], 0, g.tables[kind]);
        }
        if (!Array.isArray(g.guardIds)) g.guardIds = [];
        if (!Array.isArray(g.history)) g.history = [];
        if (!g.lastNight || typeof g.lastNight !== "object") g.lastNight = null;
        g.history = g.history.slice(-14);
        g.guardIds = [...new Set(g.guardIds.filter(id => typeof id === "string" && id))].slice(0, 4);
        for (const name of ["heat", "councilTension", "bossPressure"]) g[name] = integer(g[name], 0, 100);
        for (const name of ["lounge", "oversight"]) g[name] = integer(g[name], 0, 3);
        if (!["cautious", "balanced", "aggressive"].includes(g.policy)) g.policy = "balanced";
        g.version = 1;
        return g;
    };
    G.manager = () => V.clubEligible();
    G.licensed = () => setup.UpperDistrict.hasAccess() && setup.UpperDistrict.canStartGamingRound();
    G.guardList = () => G.state().guardIds.map(U.person).filter(alive);
    G.bossVisiting = function () {
        const boss = U.boss(), c = setup.WorldState.clock();
        return alive(boss) && U.ensure().status !== "leader" && day() % 13 === 4
            && Number(c.hour) >= 19 && Number(c.hour) < 22;
    };
    // Rare, genuine movement, not a character teleported by a render call.
    const wasAtHome = V.bossAtHome;
    V.bossAtHome = function () { return !G.bossVisiting() && wasAtHome.call(this); };
    G.patrons = function () {
        const g=G.state(),boss=U.boss(),deputy=V.deputy();
        const count=Math.min(20,kinds.reduce((n,k)=>n+g.open[k],0)*2+g.lounge);
        if (!count)return [];
        // Adults only: children of upper-district households do not gamble.
        return (setup.NPC.ensurePopulation()||[]).filter(p=>alive(p) && U.adult(p)
            && Number(p.homeLocation)===13 && p.id!==boss?.id && p.id!==deputy?.id
            && !g.guardIds.includes(p.id))
            .sort((a,b)=>hash("gaming075:"+day()+":"+a.id)-hash("gaming075:"+day()+":"+b.id)
                ||String(a.id).localeCompare(String(b.id))).slice(0,count);
    };
    setup.NPCScheduleHooks.register("underworld.gamingManagement075", 30, function () {
        const boss = U.boss(), g = G.state();
        if (G.bossVisiting() && alive(boss)) {
            boss.state = boss.state || {};
            boss.state.currentLocation = 13;
            boss.state.currentVenue = "gaming";
            boss.state.activity = "socialising";
            boss.state.underworldCasinoVisit075 = day();
        }
        if (V.isGamingShift()) {
            // The same named clients who finance the ledger actually visit
            // the room in the NPC schedule, never because a screen rendered.
            for (const patron of G.patrons()) {
                patron.state = patron.state || {};
                if (Number(patron.state?.illness?.severity || 0) >= 40
                    || Number(patron.state?.injury?.severity || 0) >= 40) continue;
                patron.state.currentLocation = 13;
                patron.state.currentVenue = "gaming";
                patron.state.activity = "socialising";
                patron.state.underworldGamingVisit075 = day();
            }
            for (const guard of G.guardList()) {
                if (guard.state?.injury?.severity >= 40 || guard.state?.illness?.severity >= 40) continue;
                guard.state = guard.state || {};
                guard.state.currentLocation = 13;
                guard.state.currentVenue = "gaming";
                guard.state.activity = "working";
                guard.state.underworldGuardShift075 = day();
            }
        }
        return;
    });
    G.guardCandidate = function () {
        const occupied = new Set(G.state().guardIds);
        const gang = new Set(S.staff().map(p => p.id));
        const boss = U.boss(), deputy = V.deputy();
        return (setup.NPC.ensurePopulation() || []).filter(p => alive(p) && !occupied.has(p.id)
            && !gang.has(p.id) && p.id !== boss?.id && p.id !== deputy?.id
            && !p.councilRole && !p.specialRole
            && ["unemployed", "porter", "laborer", "worker"].includes(p.occupation)
            && Number(p.state?.injury?.severity || 0) < 40
            && Number(p.state?.illness?.severity || 0) < 40)
            .sort((a,b) => hash("guard075:" + a.id) - hash("guard075:" + b.id)
                || String(a.id).localeCompare(String(b.id)))[0] || null;
    };
    G.investPrice = (id) => {
        const g = G.state();
        if (kinds.includes(id)) return (cost[id] || 10) + g.tables[id] * 6;
        if (["lounge", "oversight"].includes(id)) return cost[id] + g[id] * 5;
        return Infinity;
    };
    G.invest = function (id) {
        if (!G.manager() || (!kinds.includes(id) && !["lounge", "oversight"].includes(id))) return false;
        const g = G.state(), s = S.state();
        const current = kinds.includes(id) ? g.tables[id] : g[id];
        const maximum = kinds.includes(id) ? limit[id] : 3;
        const price = G.investPrice(id);
        if (current >= maximum || s.treasury < price || g.lastInvestment[id] === day()) return false;
        s.treasury -= price;
        if (kinds.includes(id)) { g.tables[id]++; g.open[id]++; }
        else g[id]++;
        g.lastInvestment[id] = day();
        g.heat = integer(g.heat + (id === "roulette" ? 3 : id === "lounge" ? 2 : 0), 0, 100);
        S.emit("clubInvestment075", [V.deputy()?.id], { type: id, amount: price, capacity: current + 1 }, [V.deputy()?.id], true);
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        return true;
    };
    G.allocate = function (id, delta) {
        if (!G.manager() || !kinds.includes(id) || ![-1,1].includes(delta)) return false;
        const g = G.state(), next = g.open[id] + delta;
        if (next < 0 || next > g.tables[id] || g.lastAllocation[id] === day()) return false;
        g.open[id] = next;
        g.lastAllocation[id] = day();
        S.emit("clubTableAllocation075", [V.deputy()?.id], { kind: id, open: next }, [V.deputy()?.id], true);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        return true;
    };
    G.setPolicy = function (policy) {
        if (!G.manager() || !["cautious", "balanced", "aggressive"].includes(policy)) return false;
        const g = G.state();
        if (g.lastPolicyDay === day() || g.policy === policy) return false;
        g.policy = policy; g.lastPolicyDay = day();
        S.emit("clubPolicy075", [V.deputy()?.id], { policy }, [V.deputy()?.id], true);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        return true;
    };
    G.hire = function () {
        if (!G.manager()) return false;
        const g = G.state(), s = S.state(), candidate = G.guardCandidate();
        if (!candidate || g.guardIds.length >= 4 || s.treasury < 7 || g.lastHireDay === day()) return false;
        s.treasury -= 7;
        setup.SocialActions.ensureProfile(candidate).wallet += 7;
        g.guardIds.push(candidate.id); g.lastHireDay = day();
        candidate.state = candidate.state || {};
        candidate.state.underworldGuardContract075 = { day: day(), venue: "gaming" };
        S.emit("clubGuardHired075", [candidate.id,V.deputy()?.id], { signingBonus: 7 }, [candidate.id,V.deputy()?.id], true);
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        return true;
    };
    G.dismiss = function () {
        if (!G.manager()) return false;
        const g = G.state();
        if (!g.guardIds.length || g.lastHireDay === day()) return false;
        const id = g.guardIds.pop(), guard = U.person(id);
        if (guard?.state) delete guard.state.underworldGuardContract075;
        g.lastHireDay = day();
        S.emit("clubGuardDismissed075", [id,V.deputy()?.id], { dismissal: true }, [id,V.deputy()?.id], true);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        return true;
    };
    G.duty = function () {
        const g = G.state();
        return g.guardIds.map(U.person).filter(alive).filter(p => Number(p.state?.illness?.severity || 0) < 40
            && Number(p.state?.injury?.severity || 0) < 40);
    };
    // Routine club incident: changing surveillance and management policy also
    // changes the chance of actual cheating, without forcing every rumour to
    // become a scripted theft or rewriting a case that has already been seen.
    const previousIncident = V.clubIncident;
    V.clubIncident = function () {
        const incident = previousIncident.call(this);
        if (!incident || incident.adjusted075) return incident;
        const g = G.state();
        const chance = integer(28 + (g.policy === "aggressive" ? 22 : g.policy === "cautious" ? -10 : 0)
            - g.oversight * 8 - G.duty().length * 4, 5, 65);
        const roll = hash("club075:cheating:" + incident.day + ":" + incident.targetId) % 100;
        if (roll < chance) incident.kind = "cheat";
        else if (incident.kind === "cheat") incident.kind = ["ruin", "complaint", "missingReceipt"][roll % 3];
        incident.adjusted075 = true;
        return incident;
    };
    G.record = function (type, fields) {
        S.emit(type, [V.deputy()?.id,U.boss()?.id], fields || {}, [V.deputy()?.id,U.boss()?.id]);
    };
    G.settleDay = function () {
        const g = G.state(), s = S.state(), today = day();
        if (g.lastDay >= today || !setup.NPCState.population().length) return false;
        g.lastDay = today;
        // Old, inactive staff never remain phantom employees in a save.
        g.guardIds = g.guardIds.filter(id => alive(U.person(id)));
        const staff = G.duty(), boss = U.boss(), deputy = V.deputy();
        const patrons = G.patrons();
        const tableCount = kinds.reduce((n, k) => n + g.open[k], 0);
        const quality = setup.GamingSupplies;
        const maxPatrons = Math.min(patrons.length, tableCount * 2 + g.lounge
            + (quality ? quality.bonusPatrons() : 0));
        let receipts = 0, payouts = 0, visits = 0;
        // No fake gamblers or invented winnings. All transfers use saved wallets.
        for (const person of patrons.slice(0, maxPatrons)) {
            const wallet = setup.SocialActions.ensureProfile(person);
            const wager = Math.min(integer(wallet.wallet, 0, 999999), 1 + hash("stake075:" + today + ":" + person.id) % (3 + g.lounge
                + (quality ? quality.state().upgrades.finish + quality.state().upgrades.service : 0)));
            if (!wager) continue;
            wallet.wallet -= wager; s.treasury += wager; receipts += wager; visits++;
            const roll = hash("payout075:" + today + ":" + person.id) % 100;
            const winThreshold = g.policy === "aggressive" ? 36 : g.policy === "cautious" ? 47 : 43;
            const reward = roll < winThreshold ? Math.min(s.treasury, wager * 2) : 0;
            if (reward) { s.treasury -= reward; wallet.wallet += reward; payouts += reward; }
            if (wager >= 6 && !reward) S.relativeImpact(person, wager, "clubGaming075");
        }
        let wages = 0;
        for (const employee of staff) {
            if (s.treasury < 2) {
                g.guardIds = g.guardIds.filter(id => id !== employee.id);
                if (employee.state) delete employee.state.underworldGuardContract075;
                G.record("clubUnpaidGuard075", { guardId: employee.id, unpaid: true });
                continue;
            }
            s.treasury -= 2; setup.SocialActions.ensureProfile(employee).wallet += 2; wages += 2;
        }
        const profit = receipts - payouts - wages;
        g.grossWagers += receipts; g.grossPayouts += payouts; g.totalWages += wages;
        g.lifetimeNet += profit; g.visits += visits;
        // Growth is increasingly visible to the Bastion guard and Council.
        const guardCount = G.duty().length;
        const growth = g.open.roulette * 3 + (g.open.cards + g.open.bones)
            + (quality ? quality.state().upgrades.lighting + quality.state().upgrades.finish
                - quality.state().upgrades.backroom * 3 : 0) + Math.max(0, Math.floor(profit / 4))
            + (g.policy === "aggressive" ? 5 : g.policy === "cautious" ? -3 : 0)
            - g.oversight * 3 - guardCount - (tableCount === 0 ? 8 : 0);
        g.heat = integer(g.heat + growth - 3, 0, 100);
        if (g.heat >= 35) {
            g.councilTension = integer(g.councilTension + 2 + Math.floor(g.heat / 30) - g.oversight, 0, 100);
            const upper = setup.UpperDistrict.ensure();
            upper.suspicion = integer(upper.suspicion + 1 + Math.floor(g.heat / 40), 0, 100);
        } else g.councilTension = integer(g.councilTension - 2, 0, 100);
        // The Council is not an abstract number: when the club becomes too
        // conspicuous, elected councillors acquire actual distrust of the
        // existing racketeer. Only a bounded weekly event changes relations.
        if (g.councilTension >= 45 && today % 7 === 0 && g.lastCouncilSignalDay !== today) {
            const council = setup.CouncilHouse.ensure();
            const politics = setup.CouncilHouse.ensurePolitics();
            const official = (politics.councilIds || []).map(U.person).find(alive);
            council.suspicion = integer(council.suspicion + 3, 0, 100);
            if (official && alive(boss) && official.id !== boss.id) {
                setup.NPC.addRole(official, boss.id, "suspects", { trust: -5, affinity: -2 });
                setup.NPC.addRole(boss, official.id, "politicalRival", { trust: -3, resentment: 3, secret: true });
            }
            g.lastCouncilSignalDay = today;
            G.record("clubCouncilPressure075", { tension: g.councilTension,
                officialId: official?.id || null, bossId: boss?.id || null });
        }
        // The boss trusts efficient operations; he does not like investigations.
        if (g.councilTension > 40) {
            g.bossPressure = integer(g.bossPressure + 2 + Math.floor(g.councilTension / 30), 0, 100);
            if (U.ensure().status === "member" && U.ensure().grade >= 4 && alive(boss))
                setup.SocialActions.changeRelation(boss, { trust: -2, resentment: 2, respect: -1 });
        } else if (profit >= 2) g.bossPressure = integer(g.bossPressure - 2, 0, 100);
        // Inspection transfers a REAL fine to an actual Council intermediary.
        let fine = 0, inspection = false;
        if (g.councilTension >= 65 && today > g.inspectionUntil && today % 5 === 0) {
            inspection = true;
            const official = S.official();
            fine = Math.min(s.treasury, 5 + Math.floor(g.councilTension / 10));
            s.treasury -= fine;
            if (alive(official)) {
                setup.SocialActions.ensureProfile(official).wallet += fine;
                setup.NPC.addRole(official, deputy?.id || boss?.id || official.id, "suspects", { trust: -3 });
            }
            g.inspectionUntil = today + 2;
            g.bossPressure = integer(g.bossPressure + 9, 0, 100);
            G.record("clubInspected075", { amount: fine, tension: g.councilTension, officialId: official?.id });
        }
        const night = { day:today, visits, receipts, payouts, wages, profit:profit-fine,
            heat:g.heat, tension:g.councilTension, bossPressure:g.bossPressure, fine, inspection,
            treasury:s.treasury };
        g.lastNight = night; g.history.push(night); if (g.history.length > 14) g.history.shift();
        // Detailed nightly accounts already live in g.history (14 days).
        // Never duplicate them in the permanent EventLedger. Significant
        // inspections and unpaid guards are emitted separately above.
        return true;
    };
    if (setup.WorldTimeHooks) setup.WorldTimeHooks.register("underworldGaming075", () => G.settleDay(), 19);
    // 2% jackpot + ordinary colour wins; enumerated house edge > 0 at every bet.
    G.rouletteOdds = Object.freeze({ jackpot: 2, win: 42, push: 0 });
    G.rouletteReturns = Object.freeze({ jackpot: 8, win: 1.5, push: 1 });
    G.rouletteOddsFor = bet => setup.GamingLuck
        ? setup.GamingLuck.adjustOdds(G.rouletteOdds, bet,
            (outcome, amount) => Math.floor(amount * (G.rouletteReturns[outcome] || 0)), "casino")
        : G.rouletteOdds;
    G.roulettePayout = (bet, roll) => {
        const amount = integer(bet, 0, 999999);
        const odds = G.rouletteOddsFor(amount);
        return roll <= odds.jackpot ? amount * 8
            : roll <= odds.jackpot + odds.win ? Math.floor(amount * 1.5) : 0;
    };
    G.canRoulette = function (bet) {
        const g = G.state();
        const amount = Number(bet);
        return g.open.roulette > 0 && day() > g.inspectionUntil
            && G.licensed() && setup.UpperDistrict.allowedBets().includes(amount)
            && setup.Economy.tokens() >= amount && S.state().treasury >= amount * 7;
    };
    G.playRoulette = function (bet) {
        if (!G.canRoulette(bet)) return false;
        const activity = setup.UpperDistrict.perform(30, { intensity:"sedentary", heat:"warm" });
        if (activity?.interrupted || setup.Economy.tokens() < Number(bet)
            || S.state().treasury < Number(bet) * 7) return false;
        const amount = Number(bet), record = setup.UpperDistrict.ensure().gaming;
        setup.Economy.changeTokens(-amount);
        S.state().treasury += amount;
        record.totalWagered += amount;
        const roll = setup.RNG.int(1,100,"upper-gaming");
        const payout = G.roulettePayout(amount, roll);
        const paid = Math.min(S.state().treasury, payout);
        if (paid) { S.state().treasury -= paid; setup.Economy.credit(paid); }
        const odds = G.rouletteOddsFor(amount);
        const outcome = roll<=odds.jackpot ? "jackpot" : roll<=odds.jackpot+odds.win ? "win" : "loss";
        if (outcome === "loss") record.losses++;
        else { record.wins++; record.standing = integer(record.standing + (outcome==="jackpot"?4:2), -100,100); }
        record.lastResult = setup.EventLedger.prepareResult("UpperDistrict", {
            key:"underworld075.roulette."+outcome,values:{bet:amount,payout:paid},
            tone:outcome==="loss"?"bad":"good" });
        setup.Navigation.refresh("BastionUpperGamingHouse");
        return true;
    };
    for (const [lang,labels] of Object.entries({
        fr:["Tables, aménagement et équipements","Personnel et surveillance","Politique de la maison"],
        en:["Tables, fittings and supplies","Staff and security","House policy"],
        es:["Mesas, instalaciones y suministros","Personal y vigilancia","Política de la casa"],
        hu:["Asztalok, berendezés és készletek","Személyzet és biztonság","A ház szabályzata"]
    })) for (const [i,key] of ["tables","people","policy"].entries())
        setup.translations[lang][`underworld075.manager.${key}`]=labels[i];
    const oldRender=setup.Extensions.current("UpperDistrict.renderGamingPanel");
    G.display=function (container) {
        const g=G.state(),s=S.state(),show=G.manager(),wrapper=document.createElement("section");
        wrapper.className="district-actions central-action-group underworld-club-management-075";
        wrapper.setAttribute("data-ui-icon", "clipboard");
        if (show) {
            const h=document.createElement("h2");h.textContent=label("title");wrapper.appendChild(h);
            const info=document.createElement("p");
            info.textContent=label("summary",{ treasury:s.treasury, profit:g.lastNight?.profit ?? 0,
                heat:g.heat, tension:g.councilTension, boss:g.bossPressure });wrapper.appendChild(info);
        }
        const makeControls=key=>{
            const details=document.createElement("details");
            details.className="underworld-club-section-090";
            details.setAttribute("data-ui-icon", ({tables:"dice",people:"shield",policy:"clipboard"})[key]);
            const heading=document.createElement("summary");
            heading.textContent=label(`manager.${key}`);
            const body=document.createElement("div");body.className="central-action-list";
            details.append(heading,body);
            return {details,body};
        };
        const tableControls=makeControls("tables");
        const staffControls=makeControls("people");
        const policyControls=makeControls("policy");
        const visiting=G.bossVisiting() && U.boss()?.state?.currentVenue==="gaming";
        if (visiting) {
            const visit=document.createElement("p");visit.textContent=label("bossVisit",{name:U.name(U.boss())});wrapper.appendChild(visit);
        }
        if (show) {
            const status=document.createElement("p");
            status.textContent=label("layout",{roulette:g.open.roulette,cards:g.open.cards,bones:g.open.bones,
                rmax:g.tables.roulette,cmax:g.tables.cards,bmax:g.tables.bones,
                lounge:g.lounge,oversight:g.oversight,guards:G.duty().length,policy:label("policy."+g.policy)});
            wrapper.appendChild(status);
            for(const kind of kinds){
                const price=G.investPrice(kind);
                const supplies=setup.GamingSupplies;
                setup.DistrictUI.addButton(tableControls.body,label("invest."+kind,{cost:price})
                    +(supplies ? " · "+supplies.materialLabel(kind):""),()=>{
                    if(G.invest(kind))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:g.tables[kind]>=limit[kind]||s.treasury<price||g.lastInvestment[kind]===day()
                    ||(supplies&&!supplies.materialsReady(kind))});
                setup.DistrictUI.addButton(tableControls.body,label("open."+kind),()=>{
                    if(G.allocate(kind,1))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:g.open[kind]>=g.tables[kind]||g.lastAllocation[kind]===day()});
                setup.DistrictUI.addButton(tableControls.body,label("close."+kind),()=>{
                    if(G.allocate(kind,-1))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:g.open[kind]===0||g.lastAllocation[kind]===day()});
            }
            for(const kind of ["lounge","oversight"]){
                const price=G.investPrice(kind);
                const supplies=setup.GamingSupplies;
                setup.DistrictUI.addButton(tableControls.body,label("invest."+kind,{cost:price})
                    +(supplies ? " · "+supplies.materialLabel(kind):""),()=>{
                    if(G.invest(kind))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:g[kind]>=3||s.treasury<price||g.lastInvestment[kind]===day()
                    ||(supplies&&!supplies.materialsReady(kind))});
            }
            setup.DistrictUI.addButton(staffControls.body,label("hire"),()=>{
                if(G.hire())setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:s.treasury<7||g.guardIds.length>=4||g.lastHireDay===day()});
            setup.DistrictUI.addButton(staffControls.body,label("dismiss"),()=>{
                if(G.dismiss())setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:!g.guardIds.length||g.lastHireDay===day()});
            for (const policy of ["cautious","balanced","aggressive"])
                setup.DistrictUI.addButton(policyControls.body,label("setPolicy."+policy),()=>{
                    if(G.setPolicy(policy))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:g.lastPolicyDay===day()||g.policy===policy});
        }
        if (show) {
            const latest=document.createElement("p");latest.textContent=label("report",{
                day:g.lastNight?.day ?? 0,visits:g.lastNight?.visits ?? 0,
                receipts:g.lastNight?.receipts ?? 0,payouts:g.lastNight?.payouts ?? 0,
                wages:g.lastNight?.wages ?? 0,fine:g.lastNight?.fine ?? 0 });
            wrapper.appendChild(latest);
            wrapper.appendChild(tableControls.details);
            wrapper.appendChild(staffControls.details);
            wrapper.appendChild(policyControls.details);
        }
        // Ordinary gamblers see only public games and any boss who is
        // physically present — never the underworld treasury or secret debts.
        if (show || visiting) container.appendChild(wrapper);
        if (g.open.roulette > 0 && G.licensed()) {
            const roulette=setup.UpperDistrict.renderGroup(container,"underworld075.rouletteTitle","underworld075.rouletteDescription");
            const riskOdds = G.rouletteOddsFor(5);
            const risk = setup.GamingLuck ? setup.GamingLuck.expectedNet(riskOdds, 5,
                (outcome, amount) => Math.floor(amount * (G.rouletteReturns[outcome] || 0))) : -1.25;
            const details = document.createElement("details"); details.className = "upper-gaming-odds";
            const summary = document.createElement("summary"); summary.textContent = setup.t("upper.gaming.odds.toggle");
            const paragraph = document.createElement("p"); paragraph.textContent = setup.t("upper.gaming.odds.details", {
                stake:5, jackpot:riskOdds.jackpot, win:riskOdds.win, push:riskOdds.push,
                loss:100-riskOdds.jackpot-riskOdds.win-riskOdds.push, expectedLoss:Math.max(0,-risk).toLocaleString(setup.getLanguage(), {minimumFractionDigits:2,maximumFractionDigits:2}) });
            const note = document.createElement("p"); note.textContent = setup.t("upper.gaming.odds.note");
            details.append(summary, paragraph, note);
            if (setup.GamingLuck?.hasTrait?.()) {
                const lucky=document.createElement("p");
                lucky.textContent=setup.t("gambling086.casinoNote");
                details.appendChild(lucky);
            }
            roulette.appendChild(details);
            for (const bet of setup.UpperDistrict.allowedBets())
                setup.DistrictUI.addButton(roulette,label("rouletteBet",{bet}),()=>G.playRoulette(bet),
                    {icon:"roulette",disabled:!G.canRoulette(bet)});
        }
    };
    setup.Extensions.wrap("UpperDistrict.renderGamingPanel", "district.upper-district.gaming-management", function (container) {
        oldRender.call(this,container);
        G.display(container);
        setup.UnderworldEthos?.renderPursuitGaming?.(container);
    });
})(setup.GamingManagement);
