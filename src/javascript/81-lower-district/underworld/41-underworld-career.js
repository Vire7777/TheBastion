"use strict";
/* SOUPIR: The Bastion v0.2.069 — a single, persistent criminal career.
 * The boss is the same existing adult as the housing-racket boss, not a
 * second anonymous mafia chief. Missions use real NPCs, wallets, drug-sale
 * receipts and the existing conversation/career/EventLedger systems.
 * No deadlines, no invisible auto-promotion, no free membership on creation. */
setup.UnderworldCareer = setup.UnderworldCareer || {};
(function (U) {
    U.LOCATION = 10;
    U.ID = "underworld069";
    U.TASK_ID = "goal:underworld:069";
    U.INTRO_TASK_PREFIX = "goal:underworld:audience:";
    U.CRIMINAL = Object.freeze(["smuggler", "fence", "dealer"]);
    U.GRADES = Object.freeze([
        Object.freeze({ jobs: 2, tribute: 8, crime: 0 }),
        Object.freeze({ jobs: 5, tribute: 25, crime: 1 }),
        Object.freeze({ jobs: 9, tribute: 55, crime: 3 }),
        Object.freeze({ jobs: 14, tribute: 100, crime: 5 }),
        Object.freeze({ jobs: 14, tribute: 100, crime: 5 }),
        Object.freeze({ jobs: 14, tribute: 100, crime: 5 })
    ]);
    U.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    U.ensure = function () {
        const s = setup.PlayerState.ensureObject("underworldCareer069", {
            bossId: null, bossKnown: false, source: null, invitedDay: 0,
            metBoss: false, status: "outsider", grade: -1, jobsCompleted: 0,
            jobsFailed: 0, totalTribute: 0, crimes: 0, sales: 0,
            pickpockets: 0, burglaries: 0, couriers: 0, lastListenDay: 0,
            missionSerial: 0, mission: null, lastCoupDay: 0, takeover: null,
            lastMessage: null
        });
        s.status = ["outsider", "member", "leader", "exiled", "resigned"].includes(s.status) ? s.status : "outsider";
        s.grade = Math.max(-1, Math.min(5, Math.floor(Number(s.grade ?? -1))));
        if (s.status === "leader") s.grade = 5;
        for (const k of ["jobsCompleted", "jobsFailed", "totalTribute", "crimes", "sales", "pickpockets", "burglaries", "couriers", "lastListenDay", "missionSerial", "lastCoupDay", "invitedDay"]) {
            s[k] = Math.max(0, Math.floor(Number(s[k]) || 0));
        }
        if (!s.mission || typeof s.mission !== "object") s.mission = null;
        return s;
    };
    U.person = id => id && setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
    U.adult = p => Boolean(p && p.alive !== false && Number(p.age) >= 18);
    U.isMember = s => ["member", "leader"].includes((s || U.ensure()).status);
    U.name = p => p ? (setup.NPC?.isNameKnown?.(p)
        ? setup.World.personName(p)
        : setup.t("underworld089.unknownPerson")) : setup.t("ui.unknown");
    // Read-only casting for systems such as the Council. Inspecting the
    // city's powerful residents must not silently create a criminal career.
    U.peekBoss = function () {
        const s = setup.PlayerState && setup.PlayerState.section
            ? setup.PlayerState.section("underworldCareer069") : null;
        if (s && s.status === "leader") return null;
        const current = U.person(s && s.bossId);
        if (s && s.bossId) return U.adult(current) ? current : null;
        // A known dead boss is NOT silently replaced by a getter.
        const racket = setup.PlayerState && setup.PlayerState.section
            ? setup.PlayerState.section("housingRacketCase064") : null;
        const linked = racket && U.person(racket.bossId);
        if (racket && racket.bossId) return U.adult(linked) ? linked : null;
        if (!setup.NPC || !setup.NPC.ensurePopulation) return null;
        const excluded = new Set((racket && racket.crewIds || []).map(String));
        const barOwner = setup.LowerDistrict?.venueOwner?.("bar");
        if (barOwner?.id) excluded.add(String(barOwner.id));
        const pop = setup.NPC.ensurePopulation().filter(p => U.adult(p) && !excluded.has(String(p.id))
            && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(p)));
        const order = p => Math.abs(setup.Utils.stringHash(`underworld069:boss:${p.id}`));
        const sort = list => list.sort((a,b) => order(a)-order(b) || String(a.id).localeCompare(String(b.id)));
        // The parrain wears an upper-district face: his portrait decides his
        // sex, age and looks. A smuggler, fence or dealer with such a face is
        // preferred; otherwise an upper-district resident whose job the town
        // can spare takes up the trade (see U.boss).
        const upper = pop.filter(U.upperFace);
        return sort(upper.filter(p => U.CRIMINAL.includes(p.occupation)))[0]
            || sort(upper.filter(U.spareJob))[0]
            || sort(pop.filter(p => U.CRIMINAL.includes(p.occupation) && Number(p.homeLocation) === 10))[0]
            || sort(pop.filter(p => U.CRIMINAL.includes(p.occupation)))[0]
            || sort(pop)[0] || null;
    };
    U.upperFace = function (person) {
        return Boolean(setup.NPCPortraits && setup.NPCPortraits.of(person)?.group === "upper");
    };
    // A job the town keeps above its minimum staffing, held by no one with a
    // special role: its holder can turn to the underworld without a gap.
    U.spareJob = function (person) {
        // No council check here: the Council already keeps the future parrain
        // off its seats (councilBossId), and the choice must stay stable.
        if (!person || person.specialRole || U.CRIMINAL.includes(person.occupation)) return false;
        const minimum = Number((setup.NPC.MINIMUM_OCCUPATIONS || {})[person.occupation] || 0);
        if (!minimum) return true;
        const holders = setup.NPC.ensurePopulation().filter(p => p.alive !== false && p.occupation === person.occupation).length;
        return holders > minimum;
    };
    // An upper-district resident chosen as parrain takes up a criminal trade.
    U.takeUpTrade = function (boss) {
        if (!boss || U.CRIMINAL.includes(boss.occupation)) return false;
        boss.state = boss.state || {};
        boss.state.bossFormerOccupation094 = boss.occupation;
        boss.occupation = U.CRIMINAL[0];
        return true;
    };
    U.boss = function () {
        const s = U.ensure();
        if (s.status === "leader") return null;
        const boss = U.peekBoss();
        if (!boss) return null;
        if (!s.bossId) { s.bossId = boss.id; U.takeUpTrade(boss); }
        const racket = setup.HousingRacket && setup.HousingRacket.ensure
            ? setup.HousingRacket.ensure() : null;
        // Same real actor across the street racket and the underworld career;
        // this link is not disclosed to the player by an unrelated system.
        if (racket && !racket.bossId) racket.bossId = boss.id;
        return boss;
    };
    // Succession is explicit, persistent and independent of UI lookups.
    // A former boss's identity is not magically replaced in the player's memory.
    U.resolveSuccession = function () {
        const s = U.ensure();
        if (s.status === "leader" || !s.bossId) return false;
        const old = U.person(s.bossId);
        if (U.adult(old)) return false;
        const previous = s.bossId;
        // The lieutenant takes the chair and everyone below moves up one rank.
        const L = setup.UnderworldSuccession;
        if (L && L.ensure && L.heirFor) {
            const heir = L.heirFor(previous);
            if (heir === L.PLAYER) return U.inheritAsPlayer(previous);
            if (heir) return U.installHeir(previous, U.person(heir));
        }
        const network = setup.PlayerState.section("underworldEthos071") || {};
        const racket = setup.PlayerState.section("housingRacketCase064") || {};
        const excluded = new Set([String(previous), ...(racket.crewIds || []).map(String)]);
        const owner = setup.LowerDistrict?.venueOwner?.("bar");
        if (owner?.id) excluded.add(String(owner.id));
        const members = (network.crewIds || []).map(U.person).filter(U.adult);
        const all = setup.NPC.ensurePopulation().filter(p => U.adult(p) && !excluded.has(String(p.id))
            && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(p)));
        const candidates = members.filter(p => !excluded.has(String(p.id)))
            .concat(all.filter(p => U.CRIMINAL.includes(p.occupation)));
        const distinct = [...new Map(candidates.map(p => [p.id,p])).values()];
        distinct.sort((a,b) => Number(U.upperFace(b)) - Number(U.upperFace(a)) || Math.abs(setup.Utils.stringHash(`bossSuccession089:${previous}:${a.id}`))
            - Math.abs(setup.Utils.stringHash(`bossSuccession089:${previous}:${b.id}`))
            || String(a.id).localeCompare(String(b.id)));
        const next = distinct[0] || all[0];
        if (!next) return false;
        s.bossId = next.id;
        s.bossKnown = false;
        s.metBoss = false;
        s.source = null;
        s.invitedDay = 0;
        U.syncIntroductionTask();
        if (racket) {
            racket.bossId = next.id;
            racket.bossKnown = false;
        }
        if (setup.EventLedger) setup.EventLedger.emit({
            id:`underworld089:bossSuccession:${previous}:${next.id}`,
            source:"underworldCareer069",family:"underworldCareer",type:"bossSuccession",
            actorIds:[previous,next.id],witnessIds:members.map(p => p.id),knownTo:[],
            truth:{formerBoss:previous,newBoss:next.id},locationId:10
        });
        return true;
    };
    // A lieutenant inherits: his seat is filled from below, rank by rank.
    U.installHeir = function (previous, next) {
        const s = U.ensure(), L = setup.UnderworldSuccession;
        if (!U.adult(next)) return false;
        const seat = L.occupiedBy(next.id);
        s.bossId = next.id; s.bossKnown = false; s.metBoss = false; s.source = null; s.invitedDay = 0;
        U.takeUpTrade(next);
        U.syncIntroductionTask();
        const racket = setup.PlayerState.section("housingRacketCase064");
        if (racket) { racket.bossId = next.id; racket.bossKnown = false; }
        if (seat) L.promoteFrom(seat, next.id);
        if (setup.EventLedger) setup.EventLedger.emit({
            id:`underworld089:bossSuccession:${previous}:${next.id}`,
            source:"underworldCareer069",family:"underworldCareer",type:"bossSuccession",
            actorIds:[previous,next.id],witnessIds:L.crew().map(p => p.id),knownTo:[],
            truth:{formerBoss:previous,newBoss:next.id,byRank:true},locationId:10
        });
        return true;
    };
    // The player is the lieutenant: the chair is theirs, without a fight.
    U.inheritAsPlayer = function (previous) {
        const s = U.ensure(), L = setup.UnderworldSuccession;
        const seat = L.playerPost();
        s.takeover = { day: U.day(), method: "succession", oldBossId: previous, support: 0 };
        s.status = "leader"; s.grade = 5;
        if (seat) L.promoteFrom(seat, L.PLAYER);
        if (setup.HousingRacket && setup.HousingRacket.ensure) {
            const racket = setup.HousingRacket.ensure();
            if (racket.phase === "active") setup.HousingRacket.resolve("underworldTakeover");
        }
        U.emit("bossReplaced", [previous], { method: "succession", allies: 0, killed: false }, []);
        U.syncTask(); U.message("underworld.succession.playerHeir", { name: U.name(U.person(previous)) }, "good");
        return true;
    };
    if (setup.WorldTimeHooks) setup.WorldTimeHooks.register("underworldBossSuccession089", () => U.resolveSuccession(), 8);
    U.known = function () {
        const s = U.ensure();
        if (s.bossKnown) return true;
        const racket = setup.HousingRacket && setup.HousingRacket.ensure && setup.HousingRacket.ensure();
        if (racket && racket.bossKnown && racket.bossId && (!s.bossId || racket.bossId === s.bossId)) {
            s.bossId = racket.bossId; s.bossKnown = true; s.source = s.source || "housingRacket"; return true;
        }
        return false;
    };
    U.discover = function (person, source) {
        const boss = person || U.boss(); if (!U.adult(boss)) return false;
        const s = U.ensure();
        s.bossId = boss.id; s.bossKnown = true; s.source = s.source || source || "wordOfMouth";
        s.invitedDay = Math.max(s.invitedDay, U.day() + 1);
        if (setup.NPC && setup.NPC.revealPublicName) setup.NPC.revealPublicName(boss);
        U.emit("contactDiscovered", [boss.id], { source: s.source });
        U.syncIntroductionTask();
        return true;
    };
    U.emit = function (type, actors, truth, witnessIds) {
        if (!setup.EventLedger) return null;
        const s = U.ensure();
        const serial = ++s.missionSerial;
        return setup.EventLedger.emit({
            id: `underworld069:${type}:${serial}`, source: "underworldCareer069",
            family: "underworldCareer", threadId: "underworldCareer069", type,
            actorIds: (actors || []).filter(Boolean), witnessIds: (witnessIds || []).filter(Boolean),
            knownTo: ["player"], truth: truth || {}, locationId: 10
        });
    };
    U.message = function (key, values, tone) {
        const s = U.ensure(); s.lastMessage = { key, values: values || {}, tone: tone || "neutral" };
        if (!setup.LowerDistrict?.setResult) return;
        setup.LowerDistrict.setResult(key, values || {}, tone || "neutral");
        // v0.3.22: the job result belongs to this click, not to the Lower
        // District entrance. A mission accepted inside the boss's conversation
        // may navigate before the shared snapshot has run: capture it now, and
        // remove only its redundant inline copy. Never touch s.mission.
        const latest = setup.LowerDistrict.ensure().lastResult;
        if (setup.ActionResults?.note?.(latest, "LowerDistrict")) {
            setup.LowerDistrict.ensure().lastResult = null;
        }
    };
    U.refresh = function () {
        if (setup.LowerDistrict && setup.LowerDistrict.refresh) setup.LowerDistrict.refresh();
    };
    U.barOpen = function () {
        return typeof State !== "undefined" && State.passage === "BastionLowerBar"
            && Number(setup.WorldState.locationId()) === 10
            && !!(setup.LowerDistrict && setup.LowerDistrict.venueIsOpen("bar"));
    };
    U.listen = function () {
        const s = U.ensure();
        if (!U.barOpen() || s.lastListenDay === U.day() || U.known()) return false;
        s.lastListenDay = U.day();
        const owner = setup.LowerDistrict.venueOwner("bar");
        const result = setup.InteractionResolution.resolve(owner, { action: "underworldBarRumour069",
            context: "social", difficulty: 7, skills: ["streetwise", "observation", "persuasion"], randomRange: 8, threshold: 0, slope: 2 });
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        if (result.success) {
            const boss = U.boss();
            if (boss) { U.discover(boss, "lowerBarRumour"); U.message("underworld.rumour.found", { name: U.name(boss) }, "good"); }
        } else U.message("underworld.rumour.refused", {}, "neutral");
        U.refresh(); return true;
    };
    U.askContact = function (informant) {
        if (!U.adult(informant) || !U.CRIMINAL.includes(informant.occupation)) return null;
        const s = U.ensure(); if (U.known()) return { text: setup.t("underworld.contact.already") };
        const relation = informant.playerRelation || {};
        const former = setup.Careers && setup.Careers.playerFormerOccupation ? setup.Careers.playerFormerOccupation() : "";
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        if (Number(relation.trust || 0) + Number(relation.familiarity || 0) < 8 && !U.CRIMINAL.includes(former)) {
            setup.SocialActions.changeRelation(informant, { familiarity: 1 });
            return { text: setup.t("underworld.contact.refused") };
        }
        const boss = U.boss();
        if (!boss || !U.discover(boss, `informant:${informant.id}`)) return { text: setup.t("underworld.contact.refused") };
        setup.SocialActions.changeRelation(informant, { familiarity: 2, trust: 1 });
        return { text: setup.t("underworld.contact.found", { name: U.name(boss) }) };
    };
    // v0.2.092: a former sex worker can ask colleagues for a real lead.
    // Only the boss's established confidante has direct knowledge of his name;
    // other colleagues may know a REAL linked member, never a fabricated boss.
    U.askEscortColleague092 = function (informant) {
        const former = setup.Careers && setup.Careers.playerFormerOccupation
            ? setup.Careers.playerFormerOccupation() : "";
        if (former !== "escort" || !U.adult(informant) || informant.occupation !== "escort")
            return { text: setup.t("underworld092.escort.unavailable") };
        if (U.known()) return { text: setup.t("underworld.contact.already") };
        const relation = informant.playerRelation || {};
        const closeness = (Number(relation.trust) || 0) + (Number(relation.familiarity) || 0);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        setup.SocialActions.changeRelation(informant, { familiarity: 1 });
        const ethos = setup.UnderworldEthos;
        const confidante = ethos && ethos.beloved && ethos.beloved();
        if (confidante && confidante.id === informant.id) {
            if (closeness < 8) return { text: setup.t("underworld092.escort.cautious") };
            const boss = U.boss();
            // After a succession, the previous boss's confidante is not
            // automatically informed of the NEXT boss's identity.
            const actualBond = U.adult(boss) && setup.NPC.getLink
                ? setup.NPC.getLink(informant, boss.id) : null;
            if (!actualBond || !actualBond.secret || Number(actualBond.trust) < 5
                || !Array.isArray(actualBond.roles) || !actualBond.roles.includes("friend"))
                return { text: setup.t("underworld092.escort.noLead") };
            if (!U.discover(boss, "escortColleague092:" + informant.id))
                return { text: setup.t("underworld092.escort.cautious") };
            return { text: setup.t("underworld092.escort.boss", { name: U.name(boss) }) };
        }
        if (closeness < 8 || !ethos) return { text: setup.t("underworld092.escort.cautious") };
        const crew = ethos.cast().crewIds.map(U.person).filter(U.adult);
        const contact = crew.find(member => {
            const link = (informant.socialLinks || []).find(item => item.targetId === member.id);
            return link && (Number(link.trust) >= 10 || Number(link.affinity) >= 20)
                && Array.isArray(link.roles) && link.roles.some(role =>
                    ["friend", "bestFriend", "workmate", "coworker", "neighbour"].includes(role));
        });
        if (contact) {
            // Identifies a genuinely linked resident, not his clandestine role.
            setup.NPC.revealPublicName(contact);
            return { text: setup.t("underworld092.escort.contact", { name: U.name(contact) }) };
        }
        return { text: setup.t("underworld092.escort.noLead") };
    };
    U.join = function () {
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || !U.known()) return false;
        const s = U.ensure(), boss = U.boss();
        // Learning a name does not constitute an actual audience or membership.
        if (!U.adult(boss) || s.status !== "outsider" || U.day() < s.invitedDay || !s.metBoss) return false;
        if (!setup.Careers || !setup.Careers.canAcceptNewEmployment()) {
            U.message("underworld.join.employed", {}, "bad"); return false;
        }
        s.status = "member"; s.grade = 0; s.metBoss = true;
        setup.WorldState.setEmployment("underworld");
        const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network) {
            setup.Clandestine.discoverNetwork("lowerBar", "underworldCareer069", null);
            network.trust = Math.max(8, network.trust);
        }
        setup.SocialActions.changeRelation(boss, { familiarity: 8, trust: 3, respect: 2 });
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        U.emit("recruited", [boss.id], { grade: s.grade }, [boss.id]);
        U.syncTask(); U.message("underworld.join.accepted", { name: U.name(boss) }, "good"); return true;
    };
    // Looking for a target must not materialize the full social-action state
    // of every resident (the save can already hold hundreds of NPCs).
    U.walletPreview = function (person) {
        const stored = person.socialActionProfile && person.socialActionProfile.wallet;
        if (Number.isFinite(Number(stored))) return Number(stored);
        const occupation = setup.NPC.OCCUPATIONS[person.occupation] || { tier: 1 };
        return 2 + (Number(occupation.tier) || 1) * 3 + (setup.NPC.stringHash(person.id) % 9);
    };
    U.targets = function (kind) {
        const boss = U.boss();
        if (kind === "courier") {
            const lender = setup.LowerDistrict.venueOwner("lender");
            const trader = setup.LowerDistrict.venueOwner("blackMarket");
            return [lender, trader].filter(p => U.adult(p) && (!boss || p.id !== boss.id));
        }
        const all = setup.NPC && setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : [];
        return all.filter(p => U.adult(p) && Number(p.homeLocation) === 10
            && (!boss || p.id !== boss.id)
            && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(p))
            && (kind !== "burglary" || U.walletPreview(p) >= 3)
            && (kind !== "pickpocket" || U.walletPreview(p) >= 2));
    };
    U.pickTarget = function (kind) {
        const candidates = U.targets(kind);
        if (!candidates.length) return null;
        const s = U.ensure();
        const seed = `underworld069:${kind}:${U.day()}:${s.jobsCompleted}`;
        return candidates.slice().sort((a,b) =>
            Math.abs(setup.Utils.stringHash(seed + a.id)) - Math.abs(setup.Utils.stringHash(seed + b.id))
            || String(a.id).localeCompare(String(b.id)))[0];
    };
    U.startMission = function (kind) {
        const s = U.ensure(); if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || s.mission) return false;
        if (!["courier", "water", "pickpocket", "burglary"].includes(kind)) return false;
        const target = kind === "water" ? null : U.pickTarget(kind);
        if (kind !== "water" && !U.adult(target)) { U.message("underworld.mission.noTarget", {}, "neutral"); return false; }
        s.mission = { id: ++s.missionSerial, kind, targetId: target && target.id || null,
            startedDay: U.day(), lastAttemptDay: 0, done: false, gross: 0, due: 0, actorId: null };
        if (target && setup.NPC && setup.NPC.revealPublicName) setup.NPC.revealPublicName(target);
        U.emit("missionAccepted", [s.bossId, s.mission.targetId], { kind, missionId: s.mission.id }, [s.bossId]);
        // Keep translation identifiers, not the French/English wording in the
        // save. The visible receipt is localized when actually shown.
        U.message("underworld.mission.accepted", {
            name: target ? U.name(target) : "",
            nameKey: target ? null : "underworld.mission.anyBuyer",
            taskKey: "underworld.mission." + kind
        }, "neutral");
        return true;
    };
    U.cancelMission = function () {
        if(U.ensure().mission?.kind==="mycelium082")return setup.UnderworldBusinessStreet?.cancelMission()||false;
        const s = U.ensure(); if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || !s.mission || s.mission.done) return false;
        const mission = s.mission;
        const target = mission.targetId && U.person(mission.targetId);
        const blameless = mission.targetId && !U.adult(target);
        s.mission = null;
        const boss = U.boss();
        if (boss && !blameless) setup.SocialActions.changeRelation(boss, { trust: -1, respect: -1 });
        U.emit(blameless ? "missionTargetLost089" : "missionAbandoned", [s.bossId, mission.targetId],
            { kind: mission.kind, missionId: mission.id, noPlayerFault:Boolean(blameless) }, [s.bossId]);
        U.message("underworld.mission.cancelled", {}, "neutral");
        return true;
    };
    U.completeOperation = function (kind, actor, gross, options) {
        const s = U.ensure(), m = s.mission;
        if (s.status !== "member" || !m || m.done || m.kind !== kind || gross <= 0) return false;
        if (m.targetId && (!actor || actor.id !== m.targetId)) return false;
        m.done = true; m.gross = Math.max(1, Math.floor(Number(gross) || 0));
        // Balance v0.3.93: the network's cut used to leave a recruit 4 tokens
        // a day, too little to eat. A member who works only for the network
        // must live on it, so the member keeps most of the take.
        m.due = Math.max(1, Math.ceil(m.gross * (kind === "burglary" ? 0.40 : 0.30)));
        m.actorId = actor ? actor.id : null;
        if (kind === "water") s.sales++;
        if (kind === "burglary") s.burglaries++;
        if (kind === "pickpocket") s.pickpockets++;
        if (kind === "courier") s.couriers++;
        U.emit("missionFulfilled", [s.bossId, m.targetId, m.actorId], { missionId: m.id, kind, gross: m.gross, tribute: m.due });
        if (!(options && options.quiet)) U.message("underworld.mission.ready", { due: m.due }, "good");
        return true;
    };
    U.onDrugSale = function (person, payment) { return U.completeOperation("water", person, payment); };
    U.onPickpocket = function (person, amount) { return U.completeOperation("pickpocket", person, amount); };
    U.failOperation = function (m, person, kind, options) {
        const s = U.ensure(); s.jobsFailed++;
        const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network) network.heat = Math.min(100, network.heat + 5);
        if (person && setup.SocialActions) setup.SocialActions.changeRelation(person,
            { familiarity: 4, trust: -7, resentment: 6, fear: 1 });
        if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(10, -2, "underworldCaught069");
        U.emit("missionFailed", [s.bossId, person && person.id], { kind, missionId: m.id }, person ? [person.id] : []);
        // A caller that tells its own scene (quiet) does not add the generic line.
        if (!(options && options.quiet)) U.message("underworld.mission.failed", {}, "bad");
    };
    // Balance v0.3.93: the underworld is an exclusive career, so one run a
    // night has to feed the member: 24 tokens for a recruit, 48 at the top.
    U.burglaryDifficulty = grade => { const g = Math.max(0, Number(grade) || 0); return g <= 2 ? 4 + g : 6 + g; };
    U.courierReward = grade => 24 + Math.min(4, Math.max(0, Number(grade) || 0)) * 6;
    U.deliverCourier = function (person) {
        const s = U.ensure(), m = s.mission;
        if (!m || m.kind !== "courier" || m.done || s.status !== "member" || !U.adult(person) || m.targetId !== person.id)
            return { text: setup.t("underworld.action.unavailable") };
        if (m.lastAttemptDay === U.day()) return { text: setup.t("underworld.mission.dailyLimit") };
        m.lastAttemptDay = U.day();
        const outcome = setup.InteractionResolution.resolve(person, { action: "underworldCourier069",
            context: "work", difficulty: 4 + Math.max(0,s.grade), skills: ["streetwise", "stealth", "persuasion"], randomRange: 9, threshold: 0, slope: 2 });
        // Balance v0.3.93: a delivery is a job, judged as work (a recipient's
        // dislike weighs at most ±8), and a haggled hand-over still pays 70%.
        setup.GameTime.advance(60, { source: "social", spontaneousOpportunity: false });
        const partial = !outcome.success && outcome.outcome === "partial";
        if (!outcome.success && !partial) {
            U.failOperation(m, person, "courier", { quiet: true });
            return { text: setup.t("underworld.courier.failed") };
        }
        const earned = Math.round(U.courierReward(s.grade) * (partial ? 0.7 : 1));
        const accounts = setup.UnderworldSociety?.state?.();
        // Balance v0.3.93: the treasury pays first, then the boss's own purse.
        // Whatever they lack is the price the parcel's buyer pays on delivery:
        // a finished run is always paid, the network no longer stiffs a member.
        const boss = U.boss(), bossWallet = U.adult(boss) ? setup.SocialActions.ensureProfile(boss) : null;
        const fromTreasury = accounts ? Math.min(earned, Number(accounts.treasury || 0)) : 0;
        if (accounts) accounts.treasury -= fromTreasury;
        const fromBoss = bossWallet ? Math.min(earned - fromTreasury, Math.max(0, Number(bossWallet.wallet || 0))) : 0;
        if (bossWallet) bossWallet.wallet -= fromBoss;
        setup.Economy.credit(earned);
        U.completeOperation("courier", person, earned, { quiet: true });
        setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1 });
        return { text: setup.t("underworld.courier.completed", { money: earned, due: s.mission.due }) };
    };
    U.performBurglary = function () {
        const s = U.ensure(), m = s.mission;
        if (s.status !== "member" || !m || m.kind !== "burglary" || m.done
            || Number(setup.WorldState.locationId()) !== 10 || (typeof State !== "undefined" && State.passage !== "BastionLowerDistrict")) return false;
        const target = U.person(m.targetId);
        if (!U.adult(target) || Number(target.homeLocation) !== 10) return false;
        if (m.lastAttemptDay === U.day()) { U.message("underworld.mission.dailyLimit", {}, "neutral"); U.refresh(); return false; }
        m.lastAttemptDay = U.day();
        const result = setup.InteractionResolution.resolve(target, { action: "underworldBurglary069",
            // v0.3.93: up to rank 2 a burglary is an apprentice's job (4 + rank);
            // the higher ranks keep 6 + rank.
            context: "physical", includeRelation: false, difficulty: U.burglaryDifficulty(s.grade),
            skills: ["stealth", "agility", "observation"], randomRange: 12, threshold: 0, slope: 2 });
        setup.GameTime.advance(90, { source: "social", spontaneousOpportunity: false });
        const wallet = setup.SocialActions.ensureProfile(target);
        // A partial break-in still counts, with half the haul.
        const partial = result.outcome === "partial";
        const amount = Math.min(Number(wallet.wallet) || 0, Math.round((18 + Math.max(0,s.grade) * 6) * (partial ? 0.5 : 1)));
        if ((result.success || partial) && amount > 0) {
            wallet.wallet -= amount;
            setup.Economy.credit(amount);
            U.completeOperation("burglary", target, amount);
            // A victim notices a theft, but does not magically know the burglar.
            U.emit("homeBurgled", [target.id], { missingTokens: amount, suspected: false });
            U.message("underworld.burglary.success", { money: amount, name: U.name(target) }, "good");
            U.foldMissionNotice("underworld.mission.ready", "underworld.burglary.success", true);
        } else {
            U.failOperation(m, target, "burglary");
            setup.PlayerState.adjustStress(5);
            U.message("underworld.burglary.failure", { name: U.name(target) }, "bad");
            U.foldMissionNotice("underworld.mission.failed", "underworld.burglary.failure", false);
        }
        U.refresh(); return true;
    };
    /* One click, one result: the generic mission notice ("the job is done,
     * report with N tokens" / "the attempt went wrong") is folded into the
     * scene's own result instead of appearing as a second outcome. The
     * report instruction is kept as a note under the scene. */
    U.foldMissionNotice = function (genericKey, sceneKey, keepAsNote) {
        const transaction = setup.ActionResults && setup.ActionResults._transaction;
        if (!transaction || !Array.isArray(transaction.results)) return false;
        const generic = transaction.results.find(item => item && item.key === genericKey);
        const scene = transaction.results.find(item => item && item.key === sceneKey);
        if (!generic || !scene) return false;
        if (keepAsNote && generic.text) scene.extra = scene.extra ? `${generic.text}\n\n${scene.extra}` : generic.text;
        transaction.results.splice(transaction.results.indexOf(generic), 1);
        if (transaction.identities && generic._identity) transaction.identities.delete(generic._identity);
        return true;
    };
    U.reportMission = function () {
        if(U.ensure().mission?.kind==="mycelium082")return setup.UnderworldBusinessStreet?.reportMission()||false;
        const s = U.ensure(), m = s.mission;
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || !m || !m.done) return false;
        if (setup.Economy.tokens() < m.due) { U.message("underworld.report.noMoney", { due: m.due }, "bad"); return false; }
        setup.Economy.changeTokens(-m.due);
        s.jobsCompleted++; s.totalTribute += m.due;
        if (["water", "pickpocket", "burglary"].includes(m.kind)) s.crimes++;
        const boss = U.boss(); if (boss) setup.SocialActions.changeRelation(boss, { familiarity: 3, trust: 2, respect: 2 });
        const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network) network.trust = Math.min(100, network.trust + 2);
        U.emit("missionReported", [s.bossId, m.targetId], { kind: m.kind, missionId: m.id, tribute: m.due,
            jobsCompleted: s.jobsCompleted, grade: s.grade }, s.bossId ? [s.bossId] : []);
        s.mission = null;
        U.syncTask(); U.message("underworld.report.accepted", { count: s.jobsCompleted, paid: m.due }, "good"); return true;
    };
    U.canPromote = function () {
        const s = U.ensure(); if (s.status !== "member" || s.grade < 0 || s.grade >= 4 || s.mission) return false;
        const g = U.GRADES[s.grade];
        return s.jobsCompleted >= g.jobs && s.totalTribute >= g.tribute && s.crimes >= g.crime && U.adult(U.boss());
    };
    U.promote = function () {
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || !U.canPromote()) return false;
        const s = U.ensure(), boss = U.boss();
        s.grade++;
        setup.SocialActions.changeRelation(boss, { familiarity: 4, trust: 3, respect: 4 });
        const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network) network.trust = Math.min(100, network.trust + 5);
        U.emit("promotion", [boss.id], { grade: s.grade, jobsCompleted: s.jobsCompleted, tribute: s.totalTribute }, [boss.id]);
        U.syncTask(); U.message("underworld.promotion", { grade: setup.t("underworld.rank."+s.grade) }, "good"); return true;
    };
    U.coupAllies = boss => (setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : []).filter(p => U.adult(p) && p.id !== boss?.id
        && U.CRIMINAL.includes(p.occupation) && Number(((p.playerRelation || {}).trust) || 0) >= 15).length;
    // v0.3.93: overthrowing the parrain is hard. His own fondness for the
    // player no longer helps (includeRelation: false); what counts is the
    // crew: trusted criminal allies and the network's support for the player.
    U.coupOptions = function (method, boss) {
        const allies = U.coupAllies(boss || U.boss());
        const support = Number(setup.UnderworldSociety?.support?.()) || 0;
        return { action: "underworldCoup069:"+method, context: method === "ambush" ? "physical" : "social",
            includeRelation: false,
            difficulty: Math.max(16, 26 - Math.min(5,allies)*2),
            baseModifier: Math.max(-6, Math.min(12, Math.round((support - 35) / 4))),
            skills: method === "ambush" ? ["stealth","combat","intimidation"] : ["persuasion","deception","streetwise"],
            randomRange: 12, threshold: 0, slope: 2 };
    };
    U.coup = function (method) {
        const s = U.ensure(), boss = U.boss();
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || s.grade !== 4 || s.mission || !U.adult(boss)
            || !["ambush", "mutiny"].includes(method) || s.lastCoupDay === U.day()) return false;
        s.lastCoupDay = U.day();
        const allies = U.coupAllies(boss);
        const result = setup.InteractionResolution.resolve(boss, U.coupOptions(method, boss));
        setup.GameTime.advance(90, { source: "social", spontaneousOpportunity: false });
        if (result.success) {
            if (method === "ambush") setup.NPCState.markDead(boss, "underworldCoup069");
            else setup.SocialActions.changeRelation(boss, { trust: -30, resentment: 30, fear: 15 });
            s.takeover = { day: U.day(), method, oldBossId: boss.id, support: allies };
            s.status = "leader"; s.grade = 5;
            if (setup.HousingRacket && setup.HousingRacket.ensure) {
                const racket = setup.HousingRacket.ensure();
                if (racket.phase === "active") setup.HousingRacket.resolve("underworldTakeover");
            }
            const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
            if (network) { network.trust = Math.max(45,network.trust); network.heat = Math.min(100,network.heat+16); }
            setup.Reputation.district.change(10, -3, "underworldCoup069");
            U.emit("bossReplaced", [boss.id], { method, allies, killed: method === "ambush" }, [boss.id]);
            U.syncTask(); U.message(method === "ambush" ? "underworld.coup.ambushWin" : "underworld.coup.mutinyWin", { name: U.name(boss) }, "good");
        } else {
            s.status = "exiled"; s.grade = -1;
            setup.WorldState.setEmployment("none");
            setup.SocialActions.changeRelation(boss, { trust: -35, affinity: -25, resentment: 35, fear: 6 });
            const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
            if (network) { network.trust = Math.max(-100,network.trust-25); network.heat = Math.min(100, network.heat+12); }
            setup.Reputation.district.change(10, -5, "underworldFailedCoup069");
            setup.PlayerState.adjustStress(12);
            U.emit("failedCoup", [boss.id], { method, allies, expelled: true }, [boss.id]);
            U.syncTask(); U.message("underworld.coup.failed", { name: U.name(boss) }, "bad");
        }
        return true;
    };
    U.discount = function (networkId) {
        const s = setup.PlayerState && setup.PlayerState.section && setup.PlayerState.section("underworldCareer069");
        return s && U.isMember(s) && ["lowerBar", "streetDealers"].includes(String(networkId))
            ? Math.min(0.15, Math.max(0,s.grade) * 0.025) : 0;
    };
    U.syncIntroductionTask = function () {
        if (!setup.Tasks || !setup.WorldState || !setup.PlayerState) return null;
        const stored=setup.PlayerState.section("underworldCareer069");
        const tasks=setup.WorldState.tasks();
        const introduced=Boolean(setup.PlayerState.section("underworldEthos071")?.introduced);
        const pending=Boolean(stored && stored.status==="outsider" && stored.bossKnown
            && stored.bossId && introduced && !stored.metBoss && Number(stored.invitedDay)>0
            && U.adult(U.person(stored.bossId)));
        const currentId=pending ? U.INTRO_TASK_PREFIX+stored.bossId : null;
        // An audience may be completed through the Upper District residence
        // (v074 overrides the old bar meeting). Record success before cleaning
        // obsolete invitations; merely reaching the bar does not count.
        if(stored && stored.metBoss && stored.bossId){
            const done=tasks.find(t=>t && t.id===U.INTRO_TASK_PREFIX+stored.bossId && t.status==="active");
            if(done)setup.Tasks.complete(done.id);
        }
        for(const task of tasks.filter(t=>t && t.status==="active"
            && String(t.id).startsWith(U.INTRO_TASK_PREFIX) && t.id!==currentId)) {
            if(setup.Tasks.withdrawOpenGoal)setup.Tasks.withdrawOpenGoal(task.id,"audienceNoLongerAvailable");
        }
        if(!pending)return null;
        return setup.Tasks.upsert({id:currentId,type:"openGoal",status:"active",
            titleKey:"underworld102.audience.title",
            descriptionKey:"underworld102.audience.description",
            descriptionValues:{dateDay:Number(stored.invitedDay),name:U.name(U.person(stored.bossId))},
            locationId:10,deadline:null});
    };
    U.syncTask = function () {
        if (!setup.Tasks) return;
        U.syncIntroductionTask();
        const s = U.ensure(), old = setup.WorldState.tasks().find(t => t && t.id === U.TASK_ID);
        if (s.status === "member" && !old) setup.Tasks.upsert({ id: U.TASK_ID, type: "openGoal", status: "active",
            titleKey: "underworld.task.title", descriptionKey: "underworld.task.description",
            locationId: 10, deadline: null });
        if (old && old.status === "active" && s.status === "leader") setup.Tasks.complete(U.TASK_ID);
        if (old && old.status === "active" && ["exiled", "resigned"].includes(s.status) && setup.Tasks.withdrawOpenGoal)
            setup.Tasks.withdrawOpenGoal(U.TASK_ID, s.status === "resigned" ? "voluntaryResignation" : "expelled");
    };
    U.actions = function (container) {
        const s = U.ensure();
        const section = document.createElement("section"); section.className = "district-actions central-action-group lower-action-group";
        section.setAttribute("data-ui-icon", "handshake");
        const heading = document.createElement("h2"); heading.textContent = setup.t("underworld.bar.heading");
        const intro = document.createElement("p");
        intro.textContent = setup.t(s.status === "leader" ? "underworld.bar.leader" : s.status === "exiled" ? "underworld.bar.exiled" : s.status === "resigned" ? "underworld.bar.resigned" : U.known() ? "underworld.bar.known" : "underworld.bar.unknown");
        const actions = document.createElement("div"); actions.className = "central-action-list";
        if (!U.known() && !setup.UnderworldEthos) setup.DistrictUI.addButton(actions, setup.t("underworld.bar.listen"), () => U.listen(),
            { disabled: s.lastListenDay === U.day() });
        else if (!["exiled", "resigned"].includes(s.status) && U.day() >= s.invitedDay
            && (!setup.UnderworldEthos || setup.UnderworldEthos.introduced())) setup.DistrictUI.addButton(actions,
            setup.t(s.status === "leader" ? "underworld.bar.run" : s.status === "member" ? "underworld074.bar.brief" : "underworld074.bar.escort"), () => U.openMeeting(), { className: "is-highlighted" });
        else if (!["exiled", "resigned"].includes(s.status) && U.known()) {
            const wait = document.createElement("p"); wait.textContent = setup.t("underworld.bar.wait", { date:setup.GameCalendar.formatDate(s.invitedDay) }); actions.appendChild(wait);
        }
        if (U.isMember(s)) {
            const label = document.createElement("p");
            label.textContent = setup.t("underworld.bar.status", { grade:setup.t("underworld.rank."+s.grade), jobs:s.jobsCompleted, tribute:s.totalTribute });
            actions.appendChild(label);
        }
        section.append(heading,intro,actions); container.appendChild(section);
    };
    U.renderDistrictOpportunity = function (container) {
        const s = U.ensure(), m = s.mission;
        if (s.status !== "member" || !m || m.kind !== "burglary" || m.done) return;
        const target = U.person(m.targetId);
        if (!U.adult(target)) return;
        const row = document.createElement("div"); row.className = "central-action-list";
        setup.DistrictUI.addButton(row, setup.t("underworld.burglary.action", { name:U.name(target) }), () => U.performBurglary(),
            { disabled:m.lastAttemptDay === U.day(), className:"is-devious" });
        container.appendChild(row);
    };
    U.renderMission = function (content) {
        const s = U.ensure(), m = s.mission;
        // No counter line in the middle of the boss's words: members read their
        // progress at the end of the meeting and their grade in the bar panel.
        if (["exiled", "resigned"].includes(s.status)) { U.renderText(content, s.status === "resigned" ? "underworld.meeting.resigned" : "underworld.meeting.exiled"); return; }
        if (s.status === "leader") { U.renderText(content, "underworld.meeting.leader"); return; }
        if (s.status === "outsider") {
            U.renderText(content, "underworld.meeting.offer");
            U.button(content,"underworld.meeting.join",()=>U.join()); return;
        }
        if (m) {
            U.renderText(content,m.done && (m.kind === "hit" || ["unpaid","spared"].includes(m.outcome))
                ? "underworld070.meeting.reportReady" : m.done ? "underworld.meeting.reportReady" : "underworld.meeting.current",{
                mission:setup.t("underworld.mission."+m.kind),
                target:m.targetId ? U.name(U.person(m.targetId)) : setup.t("underworld.mission.anyBuyer"),
                due:m.due
            });
            if (m.done) U.button(content, m.kind === "hit" || ["unpaid","spared"].includes(m.outcome)
                ? "underworld070.meeting.report" : "underworld.meeting.report",()=>U.reportMission());
            else U.button(content,"underworld.meeting.cancel",()=>U.cancelMission());
        } else {
            U.renderText(content, s.grade === 4 ? "underworld.meeting.deputy" : "underworld.meeting.choose");
            ["courier","water","pickpocket","burglary"].forEach(kind=>
                U.button(content,"underworld.mission."+kind,()=>U.startMission(kind)));
        }
        if (s.grade < 4) {
            const g=U.GRADES[s.grade];
            U.renderText(content,g.crime > 0 ? "underworld.meeting.progress" : "underworld.meeting.progressNoCrime",{jobs:s.jobsCompleted,goalJobs:g.jobs,tribute:s.totalTribute,
                goalTribute:g.tribute,crimes:s.crimes,goalCrimes:g.crime});
            if (s.grade < 2 && U.canPromote()) U.button(content,"underworld.meeting.promote",()=>U.promote());
        } else if (!m) {
            U.button(content,"underworld.coup.ambush",()=>U.coup("ambush"));
            U.button(content,"underworld.coup.mutiny",()=>U.coup("mutiny"));
        }
    };
    U.renderText = function (target,key,values) {
        const p=document.createElement("p");p.textContent=setup.t(key,values || {});target.appendChild(p); return p;
    };
    U.button = function (target,key,handler) {
        const row=document.createElement("div");row.className="central-inline-actions";
        setup.DistrictUI.addButton(row,setup.t(key),()=>{
            handler();
            if (setup.GameModal) setup.GameModal.close({silent:true});
            U.refresh();
        });target.appendChild(row);
    };
    U.openMeeting = function () {
        const s=U.ensure(),boss=s.status === "leader" ? null : U.boss();
        if (!U.barOpen() || !U.known() || ["exiled", "resigned"].includes(s.status) || U.day() < s.invitedDay || (!U.adult(boss) && s.status !== "leader")) return false;
        if (boss && !s.metBoss) {
            s.metBoss=true;
            const audienceId=U.INTRO_TASK_PREFIX+boss.id;
            if(setup.Tasks && setup.Tasks.complete)setup.Tasks.complete(audienceId);
            U.emit("firstAudience",[boss.id],{},[boss.id]);
            setup.SocialActions.changeRelation(boss,{familiarity:4});
        }
        setup.GameModal.open(setup.t(s.status === "leader" ? "underworld.meeting.leaderTitle" : "underworld.meeting.title",{name:U.name(boss)}),content=>{
            if (boss) U.renderText(content,"underworld.meeting.intro",{name:U.name(boss)});
            U.renderMission(content);
        },"underworld-meeting-069",null,{persistOnOpen:true});
        return true;
    };
    if (setup.Careers && setup.Careers.register) setup.Careers.register("underworld", {
        getActive() {const s=setup.PlayerState && setup.PlayerState.section && setup.PlayerState.section("underworldCareer069");
            return s && U.isMember(s)?{type:"underworld",state:s,grade:s.grade,
                shifts:s.jobsCompleted,locationId:10}:null;},
        render(container) {
            const s = U.ensure();
            const translate = (key, values) => setup.t("underworld323.work." + key, values || {});
            const section = (key, className) => {
                const card = document.createElement("section");
                card.className = "record-modal-section underworld-work-card " + className;
                const heading = document.createElement("h3");
                heading.textContent = translate(key);
                card.appendChild(heading);
                container.appendChild(card);
                return card;
            };
            const line = (card, label, value) => {
                const row = document.createElement("div");
                row.className = "underworld-work-line";
                const dt = document.createElement("span");
                dt.className = "underworld-work-label";
                dt.textContent = label;
                const dd = document.createElement("strong");
                dd.textContent = String(value);
                row.append(dt, dd);
                card.appendChild(row);
                return row;
            };
            const note = (card, key, values) => {
                const p = document.createElement("p");
                p.className = "underworld-work-note";
                p.textContent = translate(key, values);
                card.appendChild(p);
                return p;
            };
            const position = section("position", "underworld-work-position");
            line(position, translate("rank"), setup.t("underworld.rank." + s.grade));
            line(position, translate("reported"), s.jobsCompleted);
            line(position, translate("tribute"), s.totalTribute);
            line(position, translate("criminal"), s.crimes);
            if (s.status === "leader") {
                note(section("advance", "underworld-work-advancement"), "leader");
            } else if (s.grade >= 0 && s.grade < 4) {
                const goal = U.GRADES[s.grade];
                const advancement = section("advance", "underworld-work-advancement");
                note(advancement, "next", {rank:setup.t("underworld.rank." + (s.grade + 1))});
                const requirement = (label, current, target) => {
                    const row = line(advancement, translate(label), current + " / " + target);
                    row.classList.add(current >= target ? "is-met" : "is-pending");
                };
                requirement("requirement.jobs", s.jobsCompleted, goal.jobs);
                requirement("requirement.tribute", s.totalTribute, goal.tribute);
                if (goal.crime > 0) requirement("requirement.crimes", s.crimes, goal.crime);
                else note(advancement, "noCrime");
                if (s.mission) note(advancement, "pending");
                if (s.grade < 2) note(advancement, "junior");
                else {
                    requirement("requirement.support", setup.UnderworldSociety.support(), 35);
                    note(advancement, "senior");
                }
            } else if (s.grade === 4) {
                note(section("advance", "underworld-work-advancement"), "deputy");
            }
            const assigned = section("assignment", "underworld-work-assignment");
            const mission = s.mission;
            if (!mission) note(assigned, "assignmentNone");
            else if (mission.done) note(assigned, "assignmentReady");
            else note(assigned, "assignmentActive", {
                mission: setup.t("underworld.mission." + mission.kind),
                target: mission.targetId ? U.name(U.person(mission.targetId)) : setup.t("underworld.mission.anyBuyer")
            });
        }
    });
    if (setup.ConversationProviders && setup.ConversationProviders.register) setup.ConversationProviders.register({
        id:"underworld069", priority:42,
        actionGroups(person) {
            if (!U.adult(person)) return [];
            const stored=setup.PlayerState && setup.PlayerState.section && setup.PlayerState.section("underworldCareer069");
            const isEscortColleague = person.occupation === "escort" && setup.Careers
                && setup.Careers.playerFormerOccupation && setup.Careers.playerFormerOccupation() === "escort";
            if (!U.CRIMINAL.includes(person.occupation) && !isEscortColleague
                && (!stored || (stored.bossId !== person.id && (!stored.mission || stored.mission.targetId !== person.id)))) return [];
            const s=stored || U.ensure(),actions=[];
            if (isEscortColleague && !U.known() && s.status === "outsider")
                actions.push({id:"underworld069:escortColleague092",labelKey:"underworld092.escort.ask",cssClass:"is-discussion"});
            if (!setup.UnderworldRecruitment && s.status!=="leader"&&! ["exiled", "resigned"].includes(s.status) && U.CRIMINAL.includes(person.occupation) && !U.known())
                actions.push({id:"underworld069:contact",labelKey:"underworld.contact.ask",cssClass:"is-discussion"});
            const m=s.mission;
            if (s.status==="member"&&m&&m.kind==="courier"&&!m.done&&m.targetId===person.id)
                actions.push({id:"underworld069:deliver",labelKey:"underworld.courier.give",cssClass:"is-devious"});
            if (s.status!=="leader"&&!["exiled", "resigned"].includes(s.status)&&U.known()&&s.bossId===person.id)
                actions.push({id:"underworld069:boss",labelKey:"underworld.contact.boss",cssClass:"is-discussion"});
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id) {
            if (id==="underworld069:escortColleague092") return U.askEscortColleague092(person);
            if (id==="underworld069:contact") return U.askContact(person);
            if (id==="underworld069:deliver") return U.deliverCourier(person);
            if (id==="underworld069:boss")return{text:setup.t("underworld.contact.bossMeet")};
            return undefined;
        }
    });
})(setup.UnderworldCareer);
