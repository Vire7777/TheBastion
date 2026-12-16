import { careerAdapters } from "./careers.mjs";
import { playField } from "../benchmark-profession-v9/field-driver.mjs";
/* SOUPIR v0.3.93 - careers that are not a daily shift: Council inspector,
   underworld, artist, stall merchant, expeditionary. Same contract as
   careers.mjs; shift(ctx) runs one working day and may travel with ctx.go.
   The bot reads only what a player sees, with one documented exception:
   an investigation whose every lead was covered is concluded truthfully,
   as a careful player who read all the findings would. */

const sum = (S, skills) => Object.keys(skills || {}).reduce((n, id) => n + S.CharacterCreation.skillValue(id), 0);
const hashPick = (list, seed) => {
    let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) | 0;
    return list[Math.abs(h) % list.length];
};
const skillsOf = options => [...new Set(options.flatMap(o => Object.keys(o.skills || {})))];

export function specialAdapters(S) {
    const CH = S.CouncilHouse;
    const inspectorGrades = () => {
        const basic = Object.values(CH.CASE_TEMPLATES || {}).flatMap(t => (t.steps || []).flatMap(s => s.options || []));
        const advanced = grade => Object.values(CH.ADVANCED_CASE_TEMPLATES || {})
            .filter(t => Number(t.minGrade || 2) <= grade)
            .flatMap(t => [...(t.scenes || []), ...(t.witnesses || []).flatMap(w => w.questions || [])]);
        const g1 = skillsOf(basic);
        return [null, 1, 2, 3, 4].map(grade => ({
            skills: grade ? (grade === 1 ? g1 : skillsOf(advanced(grade))).slice(0, 6) : g1.slice(0, 6),
            pay: grade ? CH.INSPECTOR_GRADES[grade].pay : 0
        }));
    };
    let inspectorSkillCache = null;
    const inspectorView = () => {
        const c = CH.inspectorCareer();
        const sup = CH.inspectorSupervisor();
        return Object.assign(c, { supervisorId: sup?.id || null, teamIds: [] });
    };

    /* Grade 1: routine desk cases. One session per method; report once every
       area is covered and the evidence is in. */
    function routineDay(ctx) {
        const cases = CH.currentCases().filter(c => !c.advanced && c.status === "open");
        if (!cases.length) { ctx.block("inspectorNoOpenCase"); return false; }
        let did = false;
        for (let session = 0; session < 4 && ctx.alive() && ctx.minute() < 18 * 60; session++) {
            const record = CH.currentCases().find(c => !c.advanced && c.status === "open");
            if (!record) break;
            const def = CH.caseDefinition(record);
            if (CH.caseReadyToConclude(record)) { reportRoutine(ctx, record, true); did = true; continue; }
            // Next method: an uncovered area first, then the method that suits the character.
            const covered = CH.caseInvestigatedSteps(record);
            const options = (def.steps || []).flatMap(step => CH.caseAvailableMethods(record, step.id).map(option => ({ step, option })))
                .sort((a, b) => Number(covered.has(a.step.id)) - Number(covered.has(b.step.id))
                    || (Number(b.option.evidence || 0) > 0) - (Number(a.option.evidence || 0) > 0)
                    || sum(S, b.option.skills) - sum(S, a.option.skills));
            if (!options.length) { reportRoutine(ctx, record, false); did = true; continue; }
            const { step, option } = options[0];
            ctx.action("investigate", () => CH.resolveCaseChoice(record.id, option.id, true, step.id), { case: record.templateId, step: step.id, option: option.id });
            did = true;
            if (ctx.needsBreak()) break;
        }
        return did;
    }
    function reportRoutine(ctx, record, complete) {
        const hyp = CH.CASE_HYPOTHESES[record.templateId];
        const def = CH.caseDefinition(record);
        const suspects = CH.caseSuspects(record);
        let culprit, reason;
        if (complete && def.culprit && suspects.includes(def.culprit)) { culprit = def.culprit; reason = hyp.correct[culprit]; }
        else if (complete && record.templateId === "appleCounter") { culprit = "woman"; reason = hyp.correct.woman; }
        else { culprit = hashPick(suspects, record.id); reason = hashPick(hyp.reasons, record.id + ":r"); }
        if (!culprit || !reason) { ctx.block("inspectorNoConclusion"); return false; }
        return ctx.action("caseReport", () => CH.resolveCase(record.id, culprit, reason), { case: record.templateId, complete, culprit, reason });
    }

    /* Grades 2-4: authored investigations. Scenes on site, witnesses at the
       Council (station) or where they are (field). */
    function advancedDay(ctx) {
        const open = CH.currentCases().filter(c => c.advanced && c.status === "open" && Number(c.minGrade || 2) <= CH.inspectorGrade());
        if (!open.length) { ctx.block("inspectorNoOpenCase"); return false; }
        const record = open.find(c => c.activated) || open[0];
        const def = CH.advancedDefinition(record);
        CH.activateAdvancedCase(record);
        let did = false, guard = 0;
        while (ctx.alive() && ctx.minute() < 19 * 60 && guard++ < 10 && record.status === "open") {
            // Scenes first: they unlock witness questions.
            const scene = (def.scenes || []).find(sc => !(record.sceneChecks?.[sc.id]?.completed) && Number(record.sceneChecks?.[sc.id]?.attempts || 0) < 2);
            if (scene) {
                const loc = CH.advancedSceneLocation(record, scene);
                if (!ctx.go(loc)) break;
                const r = ctx.action("inspectScene", () => CH.inspectAdvancedScene(record.id, scene.id, true), { case: record.templateId, scene: scene.id });
                if (!r) { record.sceneChecks = record.sceneChecks || {}; record.sceneChecks[scene.id] = { ...(record.sceneChecks[scene.id] || {}), attempts: 2 }; }
                did = true; if (ctx.needsBreak()) break; continue;
            }
            const asked = askWitnesses(ctx, record, def);
            did = did || asked;
            if (!asked) break;
            if (ctx.needsBreak()) break;
        }
        if (record.status === "open" && CH.canConcludeAdvancedCase(record) && (exhausted(record, def) || ctx.day() - Number(record.openedDay || ctx.day()) >= 3)) {
            if (!ctx.go(11, "CouncilInvestigationsOffice")) return did;
            const complete = exhausted(record, def, true);
            const ids = Object.keys(def.conclusions || {});
            const truthful = ids.filter(id => ["correct", "harshTruth"].includes(def.conclusions[id].truth));
            const nuanced = ids.filter(id => def.conclusions[id].truth === "nuancedTruth");
            const pick = complete ? (truthful[0] || nuanced[0]) : hashPick(ids, record.id);
            ctx.action("caseConclusion", () => CH.resolveAdvancedConclusion(record.id, pick), { case: record.templateId, complete, conclusion: pick, truth: def.conclusions[pick].truth });
            did = true;
        }
        return did;
    }
    function questionsLeft(record, def) {
        return (def.witnesses || []).flatMap(w => (w.questions || []).filter(q => CH.advancedQuestionAvailable(record, w, q)).map(q => ({ w, q })));
    }
    function exhausted(record, def, strict = false) {
        const scenesDone = (def.scenes || []).every(sc => record.sceneChecks?.[sc.id]?.completed || (!strict && Number(record.sceneChecks?.[sc.id]?.attempts || 0) >= 2));
        const allAsked = (def.witnesses || []).every(w => (w.questions || []).every(q => (record.interviews?.[w.role] || []).includes(q.id)));
        return scenesDone && (strict ? allAsked : !questionsLeft(record, def).length);
    }
    const searched = new Set();
    function askWitnesses(ctx, record, def) {
        const left = questionsLeft(record, def);
        if (!left.length) return false;
        if (record.mode === "station") {
            if (!ctx.go(11, "CouncilInvestigationsOffice")) return false;
            CH.summonStationWitnesses(record);
            ctx.settle();
        }
        let asked = false;
        for (const { w, q } of left) {
            if (!ctx.alive() || ctx.minute() > 19 * 60) break;
            const searchKey = record.id + ":" + w.role + ":" + ctx.day();
            if (record.mode === "field" && !CH.advancedWitnessAvailable(record, w.role) && searched.has(searchKey)) continue;
            if (record.mode === "field" && !CH.advancedWitnessAvailable(record, w.role)) {
                searched.add(searchKey);
                // Look for the witness where people usually find them: work, then home.
                const person = CH.casePerson(record.actors?.[`${w.role}Id`]);
                for (const loc of [person?.workLocation, person?.location, person?.homeLocation].filter(Boolean)) {
                    if (CH.advancedWitnessAvailable(record, w.role)) break;
                    ctx.go(Number(loc));
                }
            }
            if (!CH.advancedWitnessAvailable(record, w.role)) { ctx.block("witnessNotFound", w.role); continue; }
            const r = ctx.action("askWitness", () => CH.askAdvancedQuestion(record.id, w.role, q.id), { case: record.templateId, role: w.role, question: q.id });
            asked = asked || !!r;
        }
        return asked;
    }

    /* Artist: no employer. The grade is the art reputation level (one per
       7 points, 4 at most); it rises with each sale. */
    const ART = S.ArtCareer, LD = S.LowerDistrict, YARD = S.ExpeditionYard;
    const artMemo = { lastWorkedDay: 0, seenLevel: 0, studioTried: 0 };
    const artView = () => {
        const st = ART.state(), level = ART.level();
        return { grade: st.tools ? level : -1, shifts: st.created, standing: st.reputation, lastWorkedDay: artMemo.lastWorkedDay,
            pendingPromotion: st.tools && level > artMemo.seenLevel ? level : null, supervisorId: null, teamIds: [] };
    };
    const ART_SKILLS = ["crafting", "appraisal", "reasoning", "commerce", "persuasion"];
    function artSell(ctx) {
        if (!ctx.go(4, "BastionCentralSquare") || !ART.marketReady()) { ctx.block("marketClosed"); return false; }
        let did = false;
        const st = ART.state(), day = ctx.day();
        if (ART.ashBuyable?.()) did = !!ctx.action("artSellAsh", () => ART.sellAshStatues(), { carried: ART.ashState().ashStatues }) || did;
        if (st.works.some(w => w.status === "reseller" && w.contract?.status === "pending" && w.contract.dueDay <= day))
            did = !!ctx.action("artReview", () => ART.settleReseller()) || did;
        // Cash first while poor; consignment (better price) once the name is known.
        for (const work of ART.homeWorks().slice()) {
            // Cash first while poor; a deposit when the reseller cannot pay, or once comfortable.
            const mode = ART.consignmentOpen(work) && ctx.tokens() >= 25 ? "consignment" : "buyout";
            const other = mode === "buyout" ? "consignment" : "buyout";
            const r = ctx.action("artOffer", () => ART.offer(work.id, mode) || ART.offer(work.id, other), { work: work.id, mode, quality: work.quality });
            if (r) did = true;
        }
        return did;
    }
    function artSupplies(ctx, recipes) {
        // Like a player: the daily lots at the market and the junk room, then
        // the expedition yard, then searching the sites where the part turns up.
        const R = S.ArtSites;
        const need = () => [...new Set(recipes.flatMap(id => ART.recipe(id).parts).filter(p => ART.available(p) === 0))];
        const afford = price => ctx.tokens() >= price + ctx.reserve();
        // Keep three free slots in the bag for water and food.
        const room = () => S.Inventory.count() + 3 < S.Inventory.capacity();
        const buyLots = site => {
            for (const id of need()) {
                if (!room()) { ctx.block("artBagFull"); return; }
                if (!(Number(R.shopStock(site)[id]) > 0)) continue;
                if (!afford(R.shopPrice(site, id))) { ctx.block("artPartsUnaffordable", id); continue; }
                ctx.action("artBuyLot", () => R.buy(site, id), { site, id, price: R.shopPrice(site, id) });
            }
        };
        if (!need().length) return;
        if (need().some(p => R.COMMON.includes(p)) && ctx.go(4, "BastionCentralSquare") && R.shopAt("market")) buyLots("market");
        if (need().some(p => R.COMMON.includes(p)) && ctx.minute() >= 16 * 60 && LD.ensure().knownPlaces?.junk
            && ctx.go(10, "BastionLowerJunkRoom") && R.shopAt("junk")) buyLots("junk");
        if (need().length && ctx.go(YARD.LOCATION_ID, "BastionExpeditionYard") && YARD.isOpen()) {
            for (const id of need()) {
                if (!room()) { ctx.block("artBagFull"); break; }
                if (!(ART.yardStock()[id] > 0)) { ctx.block("yardNoStock", id); continue; }
                if (!afford(ART.yardPrice(id))) { ctx.block("artPartsUnaffordable", id); continue; }
                ctx.action("artBuyPart", () => ART.buyYard(id, false), { id, price: ART.yardPrice(id) });
            }
        }
        // Searching costs only time: a quarter of an hour per attempt.
        for (const [site, def] of Object.entries(R.SITES)) {
            if (!need().some(p => def.parts.includes(p))) continue;
            if (!ctx.alive() || ctx.needsBreak() || ctx.minute() > 19 * 60 || !room()) break;
            if (!ctx.go(def.location, def.passage)) continue;
            for (let i = 0; i < 6 && room() && need().some(p => def.parts.includes(p)) && R.canScavenge(site) && R.findChance(site) >= 20; i++) {
                if (ctx.needsBreak()) break;
                ctx.action("artScavenge", () => R.scavenge(site), { site, chance: R.findChance(site) });
            }
        }
    }
    function artDay(ctx) {
        let did = artSell(ctx);
        // Poor: the three sure ash statuettes come before any artwork.
        const ashWanted = () => ctx.tokens() < 60 && ART.ashState().ashStatues < ART.ASH_DAILY_LIMIT;
        for (let i = 0; i < 3 && ctx.alive() && ashWanted() && ctx.minute() < 20 * 60; i++) {
            if (ctx.needsBreak()) ctx.eatDrink();
            if (!ctx.home() || !ART.canMakeAsh()) break;
            if (ctx.action("artAshStatue", () => ART.makeAshStatue())) did = true; else break;
        }
        // The community studio in the lower district: found by exploring it.
        for (let i = 0; i < 3 && !LD.ensure().knownPlaces.artStudio && ctx.alive() && ctx.minute() < 18 * 60 && !ctx.needsBreak(); i++) {
            if (!ctx.go(10)) break; artMemo.studioTried++; ctx.action("exploreLower", () => LD.explore());
        }
        const studio = Boolean(LD.ensure().knownPlaces.artStudio) && !S.ArtStudio?.isBanned?.();
        const recipes = Object.keys(ART.RECIPES).filter(id => studio || ART.HOME_RECIPES.includes(id))
            .sort((a, b) => ART.RECIPES[b].value - ART.RECIPES[a].value);
        for (let i = 0; i < 2 && ctx.alive() && ctx.minute() < 19 * 60 && !ctx.needsBreak(); i++) {
            if (studio) { if (!ctx.go(10, "BastionLowerArtStudio")) break; } else if (!ctx.home()) break;
            // Shared parts are a loan to the other artists: stay clear of a warning.
            const standing = Number(S.ArtStudio?.state?.().standing || 0);
            const usable = recipes.filter(id => ART.canCraft(id) && (!studio || standing - ART.recipe(id).parts.length > S.ArtStudio.WARN_DEBT + 2
                || ART.recipe(id).parts.every(p => (S.Economy.inventory() || []).includes(p))));
            if (!usable.length) {
                if (i === 0) artSupplies(ctx, recipes.slice(0, 3));
                if (!recipes.some(id => (studio ? ctx.go(10, "BastionLowerArtStudio") : ctx.home()) && ART.canCraft(id))) { ctx.block("artNoParts"); break; }
                continue;
            }
            if (ctx.action("artCraft", () => ART.craft(usable[0]), { recipe: usable[0] })) did = true; else { ctx.block("artCraftFailed", usable[0]); break; }
        }
        if (did) artMemo.lastWorkedDay = ctx.day();
        return did;
    }

    /* Underworld: the bar opens at midnight. Night: introduction, audience,
       joining, missions, tribute, promotion. Day: the mission itself. */
    const U = S.UnderworldCareer, E = S.UnderworldEthos;
    const uwMemo = { lastWorkedDay: 0, offices: [], coupChances: [], coup: null, treasury: [] };
    // Which grade-3 office a player of this seed aims for: casino or insect pit.
    const uwSeed = String(process.argv[process.argv.indexOf("--seed") + 1] || "");
    const uwPreferred = /[BD]$/.test(uwSeed) ? ["pit", "casino"] : ["casino", "pit"];
    const uwPostOrder = () => [...uwPreferred, ...UW_POSTS.filter(p => !uwPreferred.includes(p))];
    // Best chance of taking over, from the real score without its dice.
    function uwCoupChance(method) {
        const IR = S.InteractionResolution, boss = U.boss();
        if (!boss) return 0;
        const opts = U.coupOptions(method, boss);
        const sc = IR.score(boss, opts);
        return IR.chanceFromScore(sc.total - (Number(sc.components.random) || 0), 0, 2);
    }
    const UW_SKILLS = ["streetwise", "stealth", "persuasion", "agility"];
    const UW_POSTS = ["bar", "fence", "routes", "collections", "casino", "pit", "mycelium", "street", "business"];
    function uwOffice(ctx) {
        const L = S.UnderworldSuccession, post = uwMemo.officeWanted;
        if (!L || !post || !L.requirements(post)) return false;
        for (const passage of ["BastionUpperDistrict", "BastionBossResidence"]) {
            if (!ctx.go(13, passage)) continue;
            if (L.canRequest(post)) {
                const before = U.ensure().grade;
                ctx.action("underworldOffice", () => L.request(post), { post });
                if (L.ensure().playerOffice === post) uwMemo.offices.push([ctx.day(), post]);
                if (U.ensure().grade > before) { ctx.promoted(U.ensure().grade, before); uwMemo.officeWanted = null; }
                return true;
            }
        }
        ctx.block("underworldNoAudience", post);
        return false;
    }
    const uwView = () => {
        const st = U.ensure(), boss = U.boss();
        return { grade: U.isMember(st) ? st.grade : -1, shifts: st.jobsCompleted, standing: st.totalTribute, lastWorkedDay: uwMemo.lastWorkedDay,
            pendingPromotion: null, supervisorId: boss?.id || null, teamIds: (E?.cast?.().crewIds || []).filter(id => id !== boss?.id) };
    };
    function uwMission(ctx) {
        const st = U.ensure(), m = st.mission;
        if (!m || m.done) return false;
        if (m.kind === "burglary") {
            if (!ctx.go(10, "BastionLowerDistrict")) return false;
            ctx.action("burglary", () => U.performBurglary(), { target: m.targetId }); return !!U.ensure().mission?.done;
        }
        if (m.kind === "courier") {
            const target = U.person(m.targetId);
            if (!target) return false;
            // Look for the recipient where they are said to be, then at home.
            for (const place of [Number(target.state?.currentLocation), Number(target.homeLocation), Number(target.workLocation)]) {
                if (!place || !ctx.go(place)) continue;
                if (S.NPC.isVisibleToPlayer(target)) { ctx.action("courierDelivery", () => U.deliverCourier(target), { target: m.targetId }); return !!U.ensure().mission?.done; }
            }
            ctx.block("courierTargetAbsent"); return false;
        }
        return false;
    }
    /* The regulars test a newcomer (scam fee, false debt, a confidence).
       A sensible player refuses the fee, asks for proof, keeps the secret. */
    const UW_ANSWER = { fee: "reject", denial: "challenge", denial2: "challenge", counter: "challenge", debt: "askProof", debtCollect: "cancelDebt", secret: "keepSecret" };
    function uwIntroduction(ctx) {
        const R = S.UnderworldRecruitment;
        const patrons = R.patrons().filter(p => R.canAsk(p));
        const person = patrons.find(p => E.isNetworkPerson(p)) || patrons[0];
        if (!person) { ctx.block("noRecruiterAtBar"); return; }
        ctx.action("recruitmentTalk", () => R.resolve(person, "work"), { person: person.id });
        const asked = new Set();
        for (let i = 0; i < 5 && R.scene(person) && !E.introduced(); i++) {
            const stage = R.scene(person).stage;
            let choice = UW_ANSWER[stage];
            if (stage === "debt" && asked.has("askProof")) choice = "refuseDebt";
            asked.add(choice);
            ctx.action("recruitmentAnswer", () => R.resolve(person, choice), { stage, choice });
        }
    }
    function uwNight(ctx) {
        // Wait for midnight in the lower district, then do the bar's business.
        // A night worker sleeps in the evening, then goes down for midnight.
        // A parrain needs no midnight run: the crew comes to him. He goes down
        // only every other night, when the treasury is low, to order a collection.
        if (U.ensure().status === "leader" && (S.UnderworldSociety.state().treasury >= 40 || ctx.day() % 2)) {
            uwMemo.treasury.push([ctx.day(), S.UnderworldSociety.state().treasury]);
            ctx.home(); ctx.eatDrink(25); ctx.sleep(8); return;
        }
        const m0 = ctx.minute();
        if (m0 >= 6 * 60 && m0 < 21 * 60) ctx.sleep(Math.max(1, Math.floor((23 * 60 + 30 - m0) / 60)));
        if (!ctx.alive() || !ctx.go(10)) { ctx.block("barUnreachable"); return; }
        const barHours = () => S.LowerDistrict.venueIsOpen("bar");
        for (let i = 0; i < 36 && ctx.alive() && !barHours() && ctx.minute() >= 6 * 60; i++) {
            ctx.eatDrink();
            const before = S.WorldState.absoluteMinute ? S.WorldState.absoluteMinute() : ctx.minute();
            ctx.wait();
            const after = S.WorldState.absoluteMinute ? S.WorldState.absoluteMinute() : ctx.minute();
            if (after === before) S.GameTime.advance(30, { source: "wait" });
        }
        if (!ctx.alive() || !ctx.go(10, "BastionLowerBar") || !U.barOpen()) { ctx.block("barClosed"); return; }
        const st = U.ensure();
        if (st.status === "outsider") {
            if (!E.introduced()) { uwIntroduction(ctx); if (!E.introduced()) return; }
            if (ctx.day() < st.invitedDay) return;
            // At the bar a member escorts the newcomer to the boss's house uptown.
            if (!U.ensure().metBoss) {
                ctx.action("escortToBoss", () => U.openMeeting());
                if (S.WorldState.locationId() === 13) { ctx.settle(); ctx.action("meetBoss", () => U.openMeeting()); ctx.settle(); }
            }
            if (U.ensure().metBoss) ctx.action("joinUnderworld", () => U.join());
            if (U.isMember(U.ensure())) ctx.hired();
            return;
        }
        if (!U.isMember(st)) return;
        // A parrain runs the network: a nightly collection keeps the treasury
        // that pays his share (and the crew) from running dry.
        if (st.status === "leader") {
            const SO = S.UnderworldSociety;
            if (SO.state().treasury < 60) ctx.action("bossCollect", () => SO.memberOrder("collect"));
            uwMemo.treasury.push([ctx.day(), SO.state().treasury]);
            return;
        }
        if (st.mission?.done) ctx.action("reportMission", () => U.reportMission(), { due: st.mission.due });
        // At rank 4 a player weighs a takeover: only with a good chance, since failure means exile.
        if (U.ensure().status === "member" && U.ensure().grade === 4 && !U.ensure().mission) {
            const best = ["mutiny", "ambush"].map(m => [m, uwCoupChance(m)]).sort((a, b) => b[1] - a[1])[0];
            uwMemo.coupChances.push([ctx.day(), best[0], best[1]]);
            if (best[1] >= 60) {
                const ok = ctx.action("underworldCoup", () => U.coup(best[0]), { method: best[0], chance: best[1] });
                uwMemo.coup = { day: ctx.day(), method: best[0], chance: best[1], won: U.ensure().status === "leader" };
                if (U.ensure().status === "leader") ctx.promoted(5, 4);
                if (!ok && U.ensure().status !== "member") return;
            }
        }
        if (U.canPromote()) { const before = st.grade; if (ctx.action("underworldPromotion", () => U.promote())) ctx.promoted(U.ensure().grade, before); }
        // A burglary that already failed once is dropped rather than retried forever.
        const cur = U.ensure().mission;
        if (cur && !cur.done && cur.kind === "burglary" && cur.lastAttemptDay) uwMemo.crimeCooldown = 3;
        if (cur && !cur.done && cur.kind === "burglary" && cur.lastAttemptDay && ctx.day() - cur.startedDay >= 1)
            ctx.action("cancelMission", () => U.cancelMission(), { kind: cur.kind });
        // A recipient who already turned the courier away will not open up the next day.
        if (cur && !cur.done && cur.kind === "courier" && (cur.lastAttemptDay || ctx.day() - cur.startedDay >= 2))
            ctx.action("cancelMission", () => U.cancelMission(), { kind: cur.kind });
        // Ranks 3 and 4 are offices granted by the parrain in an audience at
        // his house uptown; a request needs a free hand (no mission running).
        const office = uwPostOrder().find(p => S.UnderworldSuccession?.requirements?.(p));
        uwMemo.officeWanted = office || null;
        if (!U.ensure().mission && !office) {
            // Courier runs pay from the treasury; crimes only when the next rank needs them.
            const g = U.GRADES[Math.max(0, st.grade)];
            const treasury = Number(S.UnderworldSociety?.state?.().treasury || 0);
            const boss = U.boss(), bossCash = boss ? Number(S.SocialActions.ensureProfile(boss).wallet || 0) : 0;
            const courierPays = treasury + bossCash >= U.courierReward(st.grade);
            // A crime only with a cushion, and never twice in a row after a failure.
            const crimeTry = st.crimes < g.crime && ctx.tokens() >= 15 && (uwMemo.crimeCooldown || 0) <= 0;
            const kind = crimeTry ? "burglary" : "courier";
            if (!crimeTry && uwMemo.crimeCooldown > 0) uwMemo.crimeCooldown--;
            ctx.action("startMission", () => U.startMission(kind) || U.startMission(kind === "courier" ? "burglary" : "courier"), { kind });
            // Do the job in the same night and settle before the bar closes at six,
            // so the take cannot be eaten by the morning's bills.
            if (U.ensure().mission && !U.ensure().mission.done && ctx.minute() < 4 * 60) {
                uwMission(ctx);
                if (U.ensure().mission?.done && ctx.minute() < 6 * 60 - 20 && ctx.go(10, "BastionLowerBar") && U.barOpen())
                    ctx.action("reportMission", () => U.reportMission(), { due: U.ensure().mission.due, sameNight: true });
            }
        }
    }

    /* Expeditionary: no hierarchy and no exclusive contract. The robot signs
       for a posted expedition that suits its skills, waits at the yard for
       the published departure, plays the field with the v9 driver, then
       comes home. Its "grade" is 0 once it has completed one expedition. */
    const XE = S.ExpeditionYard;
    const xMemo = { completed: 0, lastWorkedDay: 0, salary: 0, outcomes: [], acts: [], dead: 0, gone: 0 };
    function expeditionEnroll(ctx) {
        if (XE.activePlayerEnrollment?.()) return true;
        const P = S.PlayerState, now = XE.currentAbsoluteMinute();
        // Sign up only in shape: no open wound, rested, fed.
        // Sign-up only without an open wound; rest and food come before departure.
        if (S.Survival.activeInjuries().some(w => w.severity >= 18)) { ctx.block("expeditionNotFit"); return false; }
        const board = XE.ensure().expeditionCalendar?.expeditions || [];
        const score = x => {
            const def = XE.entryDefinition(x), skills = def.skills || [];
            const skill = skills.reduce((n, k) => n + S.CharacterCreation.effectiveSkillValue(k), 0) / Math.max(1, skills.length);
            const risk = { low: 0, medium: 1.2, high: 2.5, extreme: 4, lethal: 4, coercion: 4 }[def.risk] ?? 1;
            // Higher risk pays more; take it only once the crew skills can carry it.
            return skill * 1.5 - risk * 1.6 + (Number(x.estimatedHours) || 24) / 24 - (XE.entryDepartureAbsolute(x) - now) / 1440 * .7;
        };
        const next = board.filter(x => x.status === "scheduled" && !XE.manifestHasDeparted(x) && XE.remainingSeats(x) > 0
            && XE.entryDepartureAbsolute(x) > now + 60 && XE.entryDepartureAbsolute(x) - now < 2 * 1440 && Number(x.enrollmentRetryAfter || 0) <= now)
            .sort((a, b) => score(b) - score(a) || XE.entryDepartureAbsolute(a) - XE.entryDepartureAbsolute(b))[0];
        if (!next) { ctx.block("expeditionNoOpenEnrollment"); return false; }
        if (!ctx.go(2, "BastionExpeditionYard")) return false;
        ctx.action("expeditionEnroll", () => XE.enrollPlayer(next.id)?.accepted, { id: next.id, risk: XE.entryDefinition(next).risk });
        return !!XE.activePlayerEnrollment?.();
    }
    // Departure close: go to the yard, wait for the published hour, play the field.
    function expeditionGo(ctx) {
        const current = XE.activePlayerEnrollment?.();
        if (!current) return false;
        const wait = XE.entryDepartureAbsolute(current) - XE.currentAbsoluteMinute();
        if (wait > 10 * 60) return false;
        if (wait > 3 * 60 && S.PlayerState.fatigue() > 40) ctx.sleep(Math.min(8, Math.floor((wait - 90) / 60)));
        ctx.eatDrink();
        if (!ctx.go(2, "BastionExpeditionYard")) return false;
        for (let i = 0; i < 22 && ctx.alive() && !XE.readyPlayerExpedition?.(); i++) { ctx.eatDrink(); ctx.wait(); }
        const ready = XE.readyPlayerExpedition?.();
        if (!ready) { ctx.block("expeditionNotReady"); return false; }
        const before = ctx.tokens();
        if (!ctx.action("expeditionDepart", () => XE.beginPlayerExpedition(ready.id))) return false;
        const run = XE.ensure().activeRun;
        if (!run?.field364) { ctx.block("expeditionNoField"); return false; }
        XE.Field364.load(run);
        const pilot = playField(S, { strategy: "cautious" });
        if (!pilot.ended || !run.reportPrepared) { ctx.block("expeditionUnresolved:" + pilot.reason); return false; }
        const fieldRun = S.ExpeditionLab.active;
        if (fieldRun && fieldRun.acts040) { for (const l of fieldRun.acts040.log) xMemo.acts.push(l.act + ":" + l.choice); }
        if (fieldRun) { xMemo.dead += fieldRun.crew.filter(c => c.status === "dead").length; xMemo.gone += fieldRun.crew.filter(c => c.status === "gone").length; }
        const report = XE.completePlayerExpedition();
        if (S.GameModal?.close) S.GameModal.close({ silent: true });
        ctx.settle();
        if (!report) return false;
        xMemo.completed++; xMemo.lastWorkedDay = ctx.day(); xMemo.salary += Number(report.salary) || 0;
        xMemo.outcomes.push(report.outcome || run.outcome);
        xMemo.earned = (xMemo.earned || 0) + ctx.tokens() - before;
        return true;
    }
    const xBase = careerAdapters(S).manutentionnaire;


    /* Street sex work (v0.3.94): the bot reads each client, refuses the ones it
       reads as dangerous, haggles once, asks for part of the money up front and
       plays the intimacy scene attentively. Fights are played with the game's
       own exchange rules and a random timing, like an average player. */
    const SW = S.LowerDistrict.SexWork;
    const SW_SKILLS = ["persuasion", "streetwise", "empathy", "observation", "commerce", "composure"];
    const swMemo = { lastWorkedDay: 0, refused: 0, fights: [], dangers: 0, regulars: 0, protection: null, house: null, troubles: {}, stiTreatments: 0, workedSick: 0, houseOffer: "" };
    const swView = () => {
        const c = SW.career();
        return { grade: c.tier, shifts: SW.ensure().completedMeetings, standing: c.standing, lastWorkedDay: swMemo.lastWorkedDay,
            pendingPromotion: null, supervisorId: null, teamIds: [] };
    };
    function swAutoFight() {
        const F = S.FightMinigame;
        let guard = 0;
        while (F._session && !F._session.ended && guard++ < 20) {
            const session = F._session;
            const grade = F.timingGrade(S.Utils.randomInt(0, 100), F.actionConfig(session, "strike"));
            F.resolveExchange(session, "strike", grade);
            if (session.playerCondition <= 0) { swMemo.fights.push("loss"); return F.finish("loss"); }
            if (session.opponentCondition <= 0) { swMemo.fights.push("win"); return F.finish("win"); }
            if (F.shouldYield(session)) { swMemo.fights.push("mercy"); return F.finish("mercy"); }
            session.exchange += 1;
            if (session.exchange > session.maxExchanges) { swMemo.fights.push("draw"); return F.finish("draw"); }
        }
        return null;
    }
    /* Every step runs its fight, if any, before the harness looks at the screen. */
    const swAct = (ctx, label, fn, detail) => ctx.action(label, () => { const r = fn(); swAutoFight(); return r; }, detail);
    const swActive = () => Boolean(SW.ensure().current);
    function swIntimacy() {
        const person = SW.currentPerson(), profile = SW.currentProfile();
        if (!person || !profile || !SW.ensureEncounterDefinition()) return false;
        if (SW.rollDanger(profile, 0.8)) { swMemo.dangers += 1; SW.openDanger("boundary"); return swDanger(); }
        const IE = S.InteractiveEncounter, def = IE.get(SW.ENCOUNTER_ID);
        const st = IE.create(SW.ENCOUNTER_ID, { mode: "runtime", personId: person.id, profileId: profile.profileId });
        for (let round = 0; round < 8 && !st.ended; round++) {
            const options = SW.filteredIntimacyActions(st).filter(a => !a.runtimeStop && a.tone !== "selfish");
            if (!options.length) break;
            const pick = options.find(a => a.tone === "attentive") || options.find(a => a.tone === "balanced") || options[0];
            S.IntimacyCore.applyChoice(st, pick.id);
        }
        st.ended = true; st.ending = st.ending || "stop";
        def.commit(st);
        if (!swActive()) return true;
        SW.settleMeeting("intimacy");
        if (swActive()) SW.recoverPayment("persuade", true);
        return true;
    }
    function swDanger() {
        if (!swActive()) return true;
        SW.resolveDanger("deescalate", true);
        swAutoFight();
        return true;
    }
    function swMeeting(ctx, regular) {
        const name = () => SW.clientName(SW.currentPerson());
        if (!regular) {
            const profile = SW.currentProfile();
            swAct(ctx, "sexWorkRead", () => SW.askIntent(true));
            if (!swActive()) return;
            const hint = SW.readHint(profile);
            const warning = ["lower.sexwork.read.danger", "lower.sexwork.read.scam", "lower.sexwork.read.uneasy"].some(key => hint === S.t(key));
            if (warning) {
                swMemo.refused += 1;
                swAct(ctx, "sexWorkRefuse", () => SW.closeSession("refused", { countMeeting: false, resultKey: "lower.sexwork.result.refused", values: { name: name() }, tone: "neutral" }));
                return;
            }
            swAct(ctx, "sexWorkHaggle", () => SW.hagglePrice(true));
            if (!swActive()) return;
            swAct(ctx, "sexWorkGoUp", () => SW.tryGoUp(true));
            if (!swActive()) return;
        } else if (SW.currentProfile()?.possessive) {
            swAct(ctx, "sexWorkCalm", () => SW.calmJealousy());
            if (S.FightMinigame._session) swAutoFight();
            if (!swActive()) return;
            if (S.GameModal._modalKind === "lower-sexwork-danger-modal") { swAct(ctx, "sexWorkDanger", () => swDanger()); return; }
        }
        const session = SW.ensure().current;
        if (session.paymentTerm === "after") swAct(ctx, "sexWorkAskSplit", () => SW.demandPaymentChange("split", true));
        else swAct(ctx, "sexWorkTerms", () => SW.acceptPaymentTerms(true));
        if (!swActive()) return;
        swAct(ctx, "sexWorkMeeting", () => swIntimacy());
        if (swActive()) swAct(ctx, "sexWorkCloseLeftover", () => SW.finishPaidMeeting("unpaid", false));
    }
    /* v0.3.94 troubles: answered the way a careful worker would. */
    function swTroubles(ctx) {
        for (let guard = 0; guard < 6 && ctx.alive(); guard++) {
            if (SW.ensure().current) return;
            const index = SW.dueTroubleIndex();
            if (index < 0) return;
            const t = SW.riskState().troubles[index];
            const wear = SW.career().wear;
            const choice = t.kind === "stiBlame" ? (ctx.tokens() >= 20 ? "apologize" : "deny")
                : t.kind === "partner" ? "calm"
                : t.kind === "theftAccusation" ? "search"
                : t.kind === "raid" ? (wear < 50 ? "favour" : "accept")
                : t.kind === "guardDemand" ? (process.env.SW_GUARD_POLICY === "comply" ? "comply" : ctx.tokens() >= SW.guardBribe(t) + 10 ? "bribe" : SW.riskState().guardEscalation === 0 && ctx.tokens() < 25 ? "comply" : "refuse")
                : t.kind === "guardAssault" ? "resist" : "fight";
            swMemo.troubles[t.kind + ":" + choice] = (swMemo.troubles[t.kind + ":" + choice] || 0) + 1;
            swAct(ctx, "sexWorkTrouble", () => SW.answerTrouble(index, choice), { kind: t.kind, choice });
            if (S.FightMinigame._session) swAutoFight();
        }
    }
    function swDay(ctx) {
        const career = SW.career();
        // A sensible worker treats a disease before working, if the infirmary can be paid.
        if (SW.stiNeedsCare()) {
            const ID = S.InfirmaryDistrict;
            if (ID.isOpen() && ctx.go(3, null) && ID.canReceiveTreatment("deep")) {
                swMemo.stiTreatments += 1;
                swAct(ctx, "sexWorkStiCare", () => ID.receiveTreatment("deep", true));
                return false;
            }
            if (ctx.tokens() >= 20) { ctx.block("sexWorkSickWaiting"); return false; }
            SW.riskState().workSickDay = ctx.day();
            swMemo.workedSick += 1;
        }
        if (!ctx.go(10, null)) return false;
        swTroubles(ctx);
        const block = SW.workBlock();
        if (block) { ctx.block("sexWork:" + block.key); return false; }
        if (SW.riskState().houseOffer.pending) {
            const accept = ctx.tokens() >= SW.MAFIA_HOUSE_COST + 10;
            swAct(ctx, "sexWorkHouseOffer", () => SW.answerHouseOffer(accept));
            swMemo.houseOffer = (swMemo.houseOffer || "") + (accept ? "A" : "r");
        }
        if (career.protection.pending) {
            swAct(ctx, "sexWorkProtection", () => SW.answerProtection("negotiate"));
            swMemo.protection = career.protection.status + ":" + career.protection.rate;
        }
        career.useRoom = career.tier >= 1 && ctx.tokens() >= 12;
        career.notices.splice(0);
        if (career.wear >= 60 && ctx.tokens() >= 25) { ctx.block("sexWorkRestDay"); return false; }
        const maxMeetings = career.wear >= 40 ? 2 : 3;
        let meetings = 0;
        // Stop while the market is still open when no water is left for the night.
        const closing = Number(S.CentralSquare && S.CentralSquare.CLOSE_MINUTE) || 20 * 60;
        for (let tries = 0; tries < 6 && meetings < maxMeetings && ctx.alive() && ctx.minute() < 22 * 60 && !ctx.needsBreak()
            && !(S.Economy.supply("waterFlasks") < 1 && ctx.minute() >= closing - 150); tries++) {
            if (S.WorldState.locationId() !== 10 && !ctx.go(10, null)) break;
            const regular = career.tier >= 1 && ctx.tokens() >= SW.ROOM_FEE ? SW.regulars().find(p => SW.canReceive(p)) : null;
            const before = SW.ensure().completedMeetings;
            if (regular) { swMemo.regulars += 1; swAct(ctx, "sexWorkRegular", () => SW.receiveRegular(regular.personId, true)); }
            else swAct(ctx, "sexWorkSearch", () => SW.start(true));
            if (S.FightMinigame._session) swAutoFight();
            swTroubles(ctx);
            if (SW.workBlock()) break;
            if (swActive()) swMeeting(ctx, Boolean(regular));
            if (swActive()) swAct(ctx, "sexWorkAbandon", () => SW.closeSession("left", { countMeeting: false }));
            if (SW.ensure().completedMeetings > before) meetings += 1;
            ctx.settle();
        }
        // The house, once the reputation allows it and the money is there.
        if (career.tier >= 3 && !career.house.open && ctx.tokens() >= SW.HOUSE_OPENING_COST + 15) swAct(ctx, "sexWorkOpenHouse", () => SW.openHouse());
        if (career.house.open) {
            while (career.house.incidents.length) SW.answerIncident(0, ctx.tokens() >= 30);
            const candidate = SW.houseCandidates()[0];
            if (candidate) swAct(ctx, "sexWorkRecruit", () => SW.recruitWorker(candidate.id));
            swMemo.house = { workers: career.house.workers.length, earned: career.house.earnedTotal };
        }
        if (meetings > 0) swMemo.lastWorkedDay = ctx.day();
        return meetings > 0;
    }
    return {
        inspecteur: {
            label: "Inspecteur du Conseil", key: "councilHouse:inspector", location: 11, passage: "CouncilInvestigationsOffice",
            occupation: "politicalAdviser", trait: "keenEyes", firstGrade: 1,
            data: () => CH.ensure(),
            career: inspectorView,
            grades: () => (inspectorSkillCache ||= inspectorGrades()),
            requirements: next => {
                const d = CH.INSPECTOR_GRADES[next];
                return d ? { shifts: d.minShifts, standing: d.minStanding } : null;
            },
            shift: ctx => {
                if (!ctx.go(11, "CouncilInvestigationsOffice")) return false;
                const grade = CH.inspectorGrade();
                return grade >= 2 ? advancedDay(ctx) : routineDay(ctx);
            },
            accept: () => CH.acceptInspectorPromotion(),
            supervisor: () => CH.inspectorSupervisor(),
            canFit: () => true,
            isOpen: () => true,
            prepare: () => CH.prepareVisit(),
            recruit: ctx => {
                if (!ctx.go(11, "CouncilInvestigationsOffice")) return false;
                const check = CH.canApplyInspector();
                if (!check.ok) { ctx.block("inspectorApplication", check.reason); return false; }
                swAct(ctx, "inspectorInterview", () => {
                    CH.beginInspectorInterview();
                    // A careful candidate answers with the methodical option, as written.
                    for (let i = 0; i < 8; i++) {
                        const app = CH.inspectorCareer().application;
                        if (!app || app.status !== "interview") break;
                        const q = CH.INSPECTOR_INTERVIEW[app.index];
                        if (!q) { CH.finishInspectorInterview(); break; }
                        const best = q.options.slice().sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0) || sum(S, b.skills) - sum(S, a.skills))[0];
                        CH.answerInspectorInterview(best.id);
                    }
                    return CH.inspectorGrade() >= 1;
                });
                return ctx.employed();
            }
        },
        tapin: {
            label: "Racolage (bas quartiers)", key: "lower:sexWork", location: 10, passage: null,
            occupation: "escort", trait: "charismatic",
            data: () => SW.ensure(),
            career: swView,
            grades: () => [0, 1, 2, 3].map(() => ({ skills: SW_SKILLS })),
            requirements: () => null,
            shift: ctx => swDay(ctx),
            accept: () => false,
            supervisor: () => null,
            canFit: () => true,
            isOpen: () => true,
            prepare: () => LD.prepareVisit(),
            recruit: () => true,
            stallReport: () => {
                const c = SW.career(), st = SW.ensure();
                return { tier: SW.tier().id, standing: c.standing, wear: c.wear, meetings: st.completedMeetings, earned: st.totalEarned, lost: st.totalLost,
                    regularsNow: SW.regulars().length, regularVisits: swMemo.regulars, refused: swMemo.refused, dangers: swMemo.dangers, fights: swMemo.fights,
                    protection: c.protection.status + ":" + c.protection.rate + ":" + c.protection.paidTotal, house: swMemo.house, sti: st.health.sti?.status || null,
                    troubles: swMemo.troubles, stiTreatments: swMemo.stiTreatments, workedSick: swMemo.workedSick, houseOffer: swMemo.houseOffer,
                    district: S.Reputation.district.get(10), banned: SW.riskState().bannedUntil, guardAssaults: SW.riskState().guardAssaults, sti: st.health.sti ? st.health.sti.type || st.health.sti.status : null };
            }
        },
        artiste: {
            label: "Artiste", key: "art:independent", location: 10, passage: null,
            occupation: "artist", trait: "artisticMind",
            data: () => ART.state(),
            career: artView,
            grades: () => [0, 1, 2, 3, 4].map(() => ({ skills: ART_SKILLS })),
            requirements: next => next <= 4 ? { standing: next * 7 } : null,
            shift: ctx => artDay(ctx),
            accept: () => { artMemo.seenLevel = ART.level(); return true; },
            supervisor: () => null,
            canFit: () => true,
            isOpen: () => true,
            prepare: () => LD.prepareVisit(),
            recruit: ctx => {
                // Tools at home or at the community studio: six tokens.
                if (!ART.state().tools) {
                    // Too poor for tools: live on ash statuettes first.
                    if (ctx.tokens() < 12) {
                        if (ART.ashBuyable?.() || (ART.ashState().ashStatues && ctx.go(4, "BastionCentralSquare") && ART.ashBuyable()))
                            ctx.action("artSellAsh", () => ART.sellAshStatues());
                        for (let i = 0; i < 3 && ctx.alive() && ctx.minute() < 20 * 60 && !ctx.needsBreak() && ART.ashState().ashStatues < ART.ASH_DAILY_LIMIT; i++) {
                            if (!ctx.home() || !ART.canMakeAsh()) break;
                            if (!ctx.action("artAshStatue", () => ART.makeAshStatue())) break;
                        }
                        if (ART.ashState().ashStatues && ctx.minute() < 17 * 60 && ctx.go(4, "BastionCentralSquare") && ART.ashBuyable())
                            ctx.action("artSellAsh", () => ART.sellAshStatues());
                        if (ctx.tokens() < 12) { ctx.block("artToolsUnaffordable"); return false; }
                    }
                    if (!ctx.home()) { ctx.block("artNoWorkshop"); return false; }
                    ctx.action("artBuyTools", () => ART.buyTools());
                }
                return ART.state().tools;
            }
        },
        /* Expeditionary: a warehouse hand who signs up for expeditions on top
           of the job, when fit; on departure day the expedition wins. */
        expeditionnaire: {
            ...xBase,
            label: "Expéditionnaire (avec emploi aux entrepôts)", trait: "tough",
            shift: ctx => {
                if (expeditionGo(ctx)) return true;
                const ok = xBase.shift(ctx);
                expeditionEnroll(ctx);
                return ok;
            },
            stallReport: () => ({ expeditions: xMemo.completed, salary: xMemo.salary, outcomes: xMemo.outcomes, acts: xMemo.acts, crewDead: xMemo.dead, crewGone: xMemo.gone })
        },
        pegre: {
            label: "Pègre", key: "underworld", location: 10, passage: null,
            occupation: "smuggler", trait: "quietStep",
            data: () => U.ensure(),
            career: uwView,
            grades: () => [0, 1, 2, 3, 4, 5].map(() => ({ skills: UW_SKILLS })),
            requirements: next => { const g = U.GRADES[next - 1]; return next <= 4 && g ? { shifts: g.jobs, tribute: g.tribute, crimes: g.crime } : null; },
            shift: ctx => { uwOffice(ctx); const ok = uwMission(ctx); if (ok) uwMemo.lastWorkedDay = ctx.day(); return ok; },
            night: ctx => uwNight(ctx),
            stallReport: () => ({ shares: S.UnderworldSuccession?.ensure?.().sharesTotal || 0, treasuryLast: uwMemo.treasury.slice(-3), offices: uwMemo.offices, coup: uwMemo.coup, status: U.ensure().status,
                coupChance: uwMemo.coupChances.length ? { first: uwMemo.coupChances[0], best: uwMemo.coupChances.reduce((a, b) => b[2] > a[2] ? b : a), last: uwMemo.coupChances.at(-1) } : null }),
            accept: () => false,
            supervisor: () => U.boss(),
            canFit: () => true,
            isOpen: () => true,
            prepare: () => LD.prepareVisit(),
            recruit: ctx => { ctx.block("underworldRecruitsAtNight"); return false; }
        }
    };
}
