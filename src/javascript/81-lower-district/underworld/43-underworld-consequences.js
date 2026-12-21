"use strict";
/* v0.2.070: consequential crime, households, adult collection dilemmas.
 * Extends the single v069 network without a second job registry or NPC roster.
 * Anonymous crimes never teach relatives the player's identity. Sexual exploitation
 * is not a playable service or debt-settlement option. All contracted targets
 * are real adult NPCs; the existing social links and economy own the aftermath. */
setup.UnderworldConsequences = setup.UnderworldConsequences || {};
(function (C) {
    const U = setup.UnderworldCareer;
    C.VERSION = 1;
    C.DEBTS = Object.freeze(["levy", "protection", "escortLevy"]);
    C.KIN = Object.freeze(["parent", "child", "sibling", "spouse", "partner", "guardian", "ward"]);
    C.isDebt = kind => C.DEBTS.includes(kind);
    C.eligible = (p, kind) => {
        if (!U.adult(p) || (setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(p))) return false;
        if (U.boss()?.id === p.id) return false;
        if (kind === "escortLevy") return p.occupation === "escort"
            && (Number(p.workLocation) === 10 || Number(p.homeLocation) === 10);
        if (kind === "protection") return ["vendor", "storekeeper", "server", "fence", "dealer", "escort"].includes(p.occupation)
            && (Number(p.workLocation) === 10 || Number(p.homeLocation) === 10);
        if (kind === "hit") return ["smuggler", "fence", "dealer", "guard", "vendor", "porter"].includes(p.occupation)
            && Number(p.homeLocation) === 10;
        return kind === "levy" && Number(p.homeLocation) === 10;
    };
    // Selection is pure: no social/economic profile is materialized while
    // searching through the settlement's living residents.
    const previousTargets = U.targets;
    U.targets = function (kind) {
        if (C.isDebt(kind) || kind === "hit") return (setup.NPC.ensurePopulation() || []).filter(p => C.eligible(p, kind));
        return previousTargets.call(U, kind);
    };
    C.closeKin = function (person) {
        if (!person || !setup.NPC || !setup.NPC.personById) return [];
        const ids = new Set();
        for (const link of person.socialLinks || []) {
            if (link && Array.isArray(link.roles) && link.roles.some(role => C.KIN.includes(role))) ids.add(link.targetId);
        }
        // A shared household is affected even where an old save has lost a link.
        if (person.householdId) for (const other of setup.NPC.ensurePopulation() || []) {
            if (other && other.id !== person.id && other.householdId === person.householdId
                && (!person.familyId || !other.familyId || person.familyId === other.familyId)) ids.add(other.id);
        }
        return [...ids].map(id => setup.NPC.personById(id))
            .filter(p => p && p.id !== person.id && p.alive !== false)
            .sort((a, b) => String(a.id).localeCompare(String(b.id))).slice(0, 8);
    };
    C.familyImpact = function (victim, loss, kind, visibleAggressor = false) {
        if (!victim || !victim.id) return null;
        const amount = Math.max(0, Math.floor(Number(loss) || 0));
        const relatives = C.closeKin(victim);
        const financial = amount > 0;
        const record = U.emit("householdAftermath070", [victim.id, ...relatives.map(p => p.id)], {
            kind, victimId: victim.id, lostTokens: amount, relativesAffected: relatives.length,
            // The family knows the shortage, not who committed an unseen theft.
            perpetratorKnown: Boolean(visibleAggressor)
        }, [victim, ...relatives].filter(p => p && p.alive !== false).map(p => p.id));
        const source = record ? `event:${record.id}` : `underworld070:${kind}:${U.day()}:${victim.id}`;
        // Player-directed fear only belongs to a victim who actually met the
        // extortionist. Anonymous burglary must not create a player grudge.
        if (visibleAggressor && setup.NPCMemory && victim.alive !== false) setup.NPCMemory.record(victim, {
            source, type: "underworldDemand", valence: -1,
            weight: financial ? Math.min(10, 4 + Math.ceil(amount / 4)) : 4,
            tags: ["family", "hardship", "crime"], fromEventLedger: true
        });
        if (financial && setup.NPCEconomy && victim.alive !== false) {
            const e = setup.NPCEconomy.ensure(victim);
            if (e && (e.status === "broke" || amount >= 7)) e.foodStock = Math.max(0, e.foodStock - 1);
            if (e && amount >= 12 && e.status === "broke") e.waterStock = Math.max(0, e.waterStock - 1);
        }
        for (const relative of relatives) {
            // Family knowledge is derived from ONE ledger record, not an extra
            // automatic negative "player memory" for an unseen crime.
            // Only a cohabiting adult's genuine household supplies are touched.
            // Children are affected through their persistent memories, never
            // assigned criminal or sexual roles.
            if (financial && relative.householdId && relative.householdId === victim.householdId
                && Number(relative.age) >= 18 && setup.NPCEconomy && amount >= 6) {
                const e = setup.NPCEconomy.ensure(relative);
                if (e) e.foodStock = Math.max(0, e.foodStock - 1);
            }
        }
        return { eventId: record && record.id, kinIds: relatives.map(p => p.id) };
    };
    const previousBurglary = U.performBurglary;
    U.performBurglary = function () {
        const m = U.ensure().mission, victim = m && m.kind === "burglary" ? U.person(m.targetId) : null;
        const wasDone = Boolean(m && m.done);
        const result = previousBurglary.call(U);
        if (!wasDone && m && m.done && victim && m.gross > 0) C.familyImpact(victim, m.gross, "burglary", false);
        return result;
    };
    const previousPickpocket = U.onPickpocket;
    U.onPickpocket = function (person, amount) {
        const count = Math.max(0, Math.floor(Number(amount) || 0));
        const result = previousPickpocket.call(U, person, amount);
        if (person && person.alive !== false && count > 0) C.familyImpact(person, count, "pickpocket", false);
        return result;
    };
    C.minGrade = Object.freeze({ levy: 0, protection: 1, escortLevy: 2, hit: 3 });
    const previousStart = U.startMission;
    U.startMission = function (kind) {
        // A public summons becomes enforceable after three days. Avoiding the
        // guards indefinitely cannot leave every new contract available;
        // there is still no conviction without a proper Council hearing.
        const overdue = C.guardCases091().some(item => item && item.status === "summons"
            && item.suspectId === "player" && U.day() >= Number(item.summonsDay || item.day) + 3);
        if (overdue) {
            U.message("guard091.contractsSuspended", {}, "bad");
            return false;
        }
        if (!C.isDebt(kind) && kind !== "hit") return previousStart.call(U, kind);
        const s = U.ensure();
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || s.mission || s.grade < C.minGrade[kind]) return false;
        // A contract is a rare, consequential order, not a daily money printer.
        if (kind === "hit") {
            const recent = Number(s.lastViolentContractDay || 0);
            if (recent && U.day() - recent < 7) return false;
            if(U.day()<=Number(s.judicialRestrictionsUntil||0) ||
                C.guardCases091().some(item => item.status === "convicted" &&
                    Number(item.custodyMinutes || 0) > 0)) return false;
            const month = Math.floor((U.day() - 1) / 30);
            const counter = s.violentContractMonth === month ? Number(s.violentContractCount || 0) : 0;
            if (counter >= 3) return false;
            const cash = Number(setup.UnderworldSociety?.state?.().treasury || 0);
            if (cash < 18 + s.grade * 2) return false;
        }
        const favored = kind === "escortLevy" && setup.UnderworldEthos
            && setup.UnderworldEthos.beloved ? setup.UnderworldEthos.beloved() : null;
        const target = favored && C.eligible(favored, kind) ? favored : U.pickTarget(kind);
        if (!C.eligible(target, kind)) { U.message("underworld.mission.noTarget", {}, "neutral"); return false; }
        const preview = U.walletPreview(target);
        let demand = C.isDebt(kind) ? Math.max(6, 9 + s.grade * 2 + (kind === "protection" ? 3 : 0)) : 0;
        if (favored && target.id === favored.id) {
            // An actual exceptional levy that exceeds her CURRENT cash.
            const profile = setup.SocialActions.ensureProfile(favored);
            demand = Math.max(demand, Math.max(0, Math.floor(Number(profile.wallet)||0)) + 6);
        }
        s.mission = { id: ++s.missionSerial, kind, targetId: target.id,
            startedDay: U.day(), lastAttemptDay: 0, done: false, gross: 0, due: 0,
            demand, outcome: null, actorId: null,
            // This claim is the character's own, not the player's omniscient
            // view of their wallet. A person with money can deny having it.
            declaredNoMoney: C.isDebt(kind) && (preview < demand ||
                setup.Utils.stringHash("underworld071:denial:" + target.id + ":" + (s.missionSerial)) % 100 < 45) };
        if (kind === "hit") {
            const month = Math.floor((U.day() - 1) / 30);
            s.violentContractCount = s.violentContractMonth === month ? Number(s.violentContractCount || 0) + 1 : 1;
            s.violentContractMonth = month;
            s.lastViolentContractDay = U.day();
        }
        if (setup.NPC.revealPublicName) setup.NPC.revealPublicName(target);
        U.emit("missionAccepted", [s.bossId, target.id], { kind, missionId: s.mission.id, demand, shortOfMoney: preview < demand }, [s.bossId]);
        U.message("underworld.mission.accepted", { task: setup.t("underworld.mission." + kind), name: U.name(target) }, "neutral");
        return true;
    };
    C.active = function (person, kind) {
        const s = U.ensure(), m = s.mission;
        return s.status === "member" && m && !m.done && U.adult(person) && m.targetId === person.id
            && (kind ? m.kind === kind : C.isDebt(m.kind) || m.kind === "hit") ? m : null;
    };
    C.settled = (m, kind, amount, due, outcome) => {
        m.done = true; m.gross = Math.max(0, Math.floor(Number(amount) || 0));
        m.due = Math.max(0, Math.floor(Number(due) || 0));
        m.outcome = outcome; m.actorId = m.targetId;
        U.emit("moralResolution070", [m.targetId], { missionId: m.id, kind, outcome, amount: m.gross, due: m.due });
    };
    C.collect = function (person, choice) {
        const m = C.active(person); if (!m || !C.isDebt(m.kind)) return { text: setup.t("underworld070.unavailable") };
        if (m.lastAttemptDay === U.day()) return { text: setup.t("underworld.mission.dailyLimit") };
        const demand = m.demand;
        if (choice === "cover" && setup.Economy.tokens() < demand) return { text: setup.t("underworld070.cannotCover", { amount:demand }) };
        if (!["cover", "press", "postpone", "report"].includes(choice)) return { text: setup.t("underworld070.unavailable") };
        m.lastAttemptDay = U.day();
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity:false });
        if (choice === "postpone") {
            setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1, fear: -1 });
            U.emit("extension070", [person.id], { kind:m.kind, missionId:m.id, untilDay:U.day()+2 }, [person.id]);
            return { text:setup.t("underworld070.postponed", { name:U.name(person) }) };
        }
        if (choice === "cover") {
            // Money leaves the PLAYER only when they actually remit it to the boss;
            // no credit is minted, and the promise cannot count twice.
            C.settled(m, m.kind, demand, demand, "covered");
            return { text:setup.t("underworld070.coveredPromise", { name:U.name(person), amount:demand }) };
        }
        if (choice === "report") {
            C.settled(m, m.kind, 0, 0, "unpaid");
            U.emit("unpaidReported070", [person.id, U.ensure().bossId], { missionId:m.id, reported:true }, [person.id]);
            setup.SocialActions.changeRelation(person, { familiarity: 2, fear: 3, trust: -2 });
            C.familyImpact(person, 0, "demand", true);
            return { text:setup.t("underworld070.reported", { name:U.name(person) }) };
        }
        const outcome = setup.InteractionResolution.resolve(person, { action:"underworldCollection070",
            context:"social", difficulty:9 + Math.max(0,U.ensure().grade),
            skills:["intimidation","streetwise","persuasion"], randomRange:10, threshold:0, slope:2 });
        if (!outcome.success) {
            U.failOperation(m, person, m.kind, { quiet: true });
            return { text:setup.t("underworld070.resisted", { name:U.name(person) }) };
        }
        const wallet = setup.SocialActions.ensureProfile(person);
        const taken = Math.min(Math.max(0,Math.floor(Number(wallet.wallet)||0)), demand);
        if (taken > 0) {
            wallet.wallet -= taken;
            setup.Economy.credit(taken);
            C.settled(m, m.kind, taken, Math.ceil(taken * .7), taken < demand ? "stripped" : "collected");
        } else C.settled(m, m.kind, 0, 0, "unpaid");
        setup.SocialActions.changeRelation(person, { familiarity:4, trust:-12, affinity:-8, resentment:12, fear:8 });
        C.familyImpact(person, taken, "extortion", true);
        return { text:setup.t(taken ? "underworld070.pressed" : "underworld070.empty", {
            name:U.name(person), amount:taken, demand }) };
    };
    // A violent death is investigated by the living city's guards, even if
    // the player never works for the network. Opening an inquiry is NOT a
    // finding of guilt: no hidden culprit identity is published or taught.
    C.guardInquiry090 = function (victim, missionId) {
        if (!victim || Number(victim.age)<18) return false;
        const registry=setup.WorldState.section("underworldGuardInquiry090", {cases:[]});
        if (!Array.isArray(registry.cases)) registry.cases=[];
        const id=`guard090:${missionId}:${victim.id}`;
        if (registry.cases.some(c=>c.id===id)) return false;
        const place=Number(setup.WorldState.locationId())||10;
        const nearby=typeof setup.NPC.presentAt==="function"
            ? setup.NPC.presentAt(place,{includePrivate:false}):[];
        const worldSeed=String(setup.RNG.ensure().seed||"");
        // A witness must be physically present at the time of the attack.
        // Presence alone does not imply that an attack was seen or that the
        // player was identified. Observations are determined once and saved.
        const witnesses=nearby.filter(p=>p && p.id!==victim.id && U.adult(p)
            && !p.state?.expeditionAwayId && !p.state?.investigationMissing)
            .slice(0,22).map(p=>({id:p.id,
                saw:setup.RNG.unitFrom(`${worldSeed}:guard091:saw:${id}:${p.id}`)<.28,
                identified:setup.RNG.unitFrom(`${worldSeed}:guard091:recognize:${id}:${p.id}`)<.58}));
        const physicalTrace=setup.RNG.unitFrom(`${worldSeed}:guard091:trace:${id}`)<.68;
        registry.cases.push({id,day:U.day(),victimId:victim.id,locationId:place,
            status:"underInquiry",suspectId:null,witnesses,
            physicalTrace,interviews:[],lastInvestigatedDay:0,verdict:null});
        // Never discard an open hearing merely to enforce a memory cap.
        if (registry.cases.length>32) {
            for (let i=0;i<registry.cases.length && registry.cases.length>32;) {
                if (["convicted","acquitted","unresolved"].includes(registry.cases[i].status))
                    registry.cases.splice(i,1);
                else i++;
            }
        }
        if (setup.EventLedger) setup.EventLedger.emit({
            id:`${id}:opened`,source:"underworldSociety073",family:"underworldInvestigation",
            type:"guardInquiryOpened",actorIds:[victim.id],witnessIds:[],knownTo:[],
            locationId:place,truth:{victimId:victim.id,criminalResponsibility:"unknown",status:"underInquiry"}
        });
        if (setup.Rumours?.publishFact) setup.Rumours.publishFact({
            id:`${id}:whisper`,source:"guardInquiry090",key:"underworld090.guardWhisper",
            originLocation:place,locations:[place],scope:"local",topics:["investigation","social"],
            importance:7,truth:"inquiryOpened",reliability:"observedPublic",
            durationDays:14,gazetteVisibility:0,recordPublication:false
        });
        return true;
    };
    for (const [lang,text] of Object.entries({
        fr:"Les gardes cherchent des témoins après une mort violente. Rien n'est encore établi.",
        en:"Guards are looking for witnesses after a violent death. Nothing has been established yet.",
        es:"Los guardias buscan testigos tras una muerte violenta. Todavía no se ha establecido lo ocurrido.",
        hu:"Az őrök egy erőszakos haláleset után tanúkat keresnek. Egyelőre semmi sem bizonyított."
    })) setup.translations[lang]["underworld090.guardWhisper"]=text;
    C.guardCases091 = function () {
        const state=setup.WorldState.section("underworldGuardInquiry090",{cases:[]});
        if(!Array.isArray(state.cases))state.cases=[];
        if(!Number.isFinite(Number(state.guardTreasury)))state.guardTreasury=0;
        return state.cases;
    };
    // Police work runs with world time, not with UI rendering or the player's
    // discovery of the mafia. Every observation was snapshotted at the crime.
    C.advanceGuard091 = function () {
        const day=U.day(); let changes=0;
        for(const item of C.guardCases091()) {
            if (!item || ["convicted","acquitted","unresolved"].includes(item.status)
                || item.lastInvestigatedDay===day) continue;
            if (["awaitingVerdict","awaitingJudge"].includes(item.status)) {
                if (day < Number(item.statementDay||day)+2) continue;
                const judge=(setup.NPCState.population()||[]).find(p=>U.adult(p)
                    && (p.councilRole || ["official","secretary"].includes(p.occupation)));
                if (!judge) {item.status="awaitingJudge";continue;}
                const independent=(item.interviews||[]).filter(x=>x.identified).length;
                const guilty=item.response==="admit" || independent>=2 && !item.defenseSucceeded;
                item.status=guilty?"convicted":"acquitted";
                item.verdict=guilty?(item.response==="admit"?"admitted":"proven"):"notProven";
                item.judgedDay=day;item.judgeId=judge.id;
                let fine=0;
                if(guilty) {
                    fine=Math.min(20,Math.max(0,Number(setup.Economy.tokens())||0));
                    if(fine) {
                        // Actual money: compensate a living adult relative up to
                        // their wallet cap; put the rest into a registered guards'
                        // fund, never the private wallet of the judge.
                        const recipient=setup.UnderworldConsequences.closeKin(
                            U.person(item.victimId)).find(p=>U.adult(p));
                        const wallet=recipient?setup.SocialActions.ensureProfile(recipient):null;
                        const available=wallet?Math.max(0,setup.NPCEconomy.MAX_WALLET-
                            Math.max(0,Number(wallet.wallet)||0)):0;
                        const restitution=Math.min(Math.floor(fine/2),available);
                        setup.Economy.changeTokens(-fine);
                        if(wallet&&restitution>0)wallet.wallet+=restitution;
                        const fund=setup.WorldState.section("underworldGuardInquiry090",{cases:[]});
                        fund.guardTreasury=Math.max(0,Number(fund.guardTreasury)||0)+fine-restitution;
                        item.finePaid=fine;
                        item.fineRestitution=restitution;
                        item.guardFundContribution=fine-restitution;
                    }
                    setup.Reputation.district.change(item.locationId,-8,"guardJustice091");
                    if(setup.PlayerState.adjustStress)setup.PlayerState.adjustStress(5);
                    const career=U.ensure();
                    career.judicialRestrictionsUntil=Math.max(Number(career.judicialRestrictionsUntil||0),day+30);
                    // The court issues a custodial order. Never mutate the
                    // player's clock inside a daily WorldTimeHook: detention
                    // is served on an actual guard interaction.
                    item.custodyMinutes = 360;
                    item.custodyServed = false;
                }
                const verdictId=`${item.id}:verdict`;
                if(setup.EventLedger) {
                    setup.EventLedger.emit({id:verdictId,source:"underworldSociety073",
                        family:"underworldInvestigation",type:"guardVerdict091",
                        actorIds:[judge.id],witnessIds:[judge.id],knownTo:["player"],
                        locationId:item.locationId,truth:{caseId:item.id,
                            victimId:item.victimId,verdict:item.verdict,fine,
                            evidenceCount:independent,judgedDay:day}});
                    for(const relative of setup.UnderworldConsequences.closeKin(U.person(item.victimId)))
                        if(U.adult(relative))setup.EventLedger.reveal(verdictId,`npc:${relative.id}`);
                }
                item.lastInvestigatedDay=day;changes++;
                continue;
            }
            if (day < Number(item.day)+2) continue;
            if (!item.lastInvestigatedDay) {
                item.lastInvestigatedDay=day;
                const people=item.witnesses||[];
                item.interviews=people.filter(w=>w.saw && U.adult(U.person(w.id)))
                    .map(w=>({id:w.id,identified:Boolean(w.identified)}));
                item.status="interviews";
                changes++;
            }
            if (day>=Number(item.day)+5 && item.status==="interviews") {
                const independent=item.interviews.filter(w=>w.identified).length;
                // One hearsay account or a physical sign of violence is not
                // proof of the attacker's identity. No automated conviction.
                if (independent>=2) {
                    item.status="summons";
                    item.summonsDay=day;
                    item.suspectId="player"; // confidential; never leaked via a getter
                } else if (day>=Number(item.day)+18) {
                    item.status="unresolved";
                    item.verdict="insufficientEvidence";
                }
                changes++;
            }
            if(day>=Number(item.day)+18 && item.status==="interviews") {
                item.status="unresolved";
                item.verdict="insufficientEvidence";
                changes++;
            }
        }
        return changes;
    };
    for (const [lang, words] of Object.entries({
        fr:"Les gardes ont émis une convocation restée sans réponse. Le réseau suspend toutes vos nouvelles missions tant que vous ne leur aurez pas parlé.",
        en:"The guards issued a summons that remains unanswered. The network will not offer any new missions until you speak to them.",
        es:"La guardia ha emitido una citación sin respuesta. La red suspende todas las misiones nuevas hasta que hables con ellos.",
        hu:"Az őrök idézést adtak ki, amelyre nem válaszoltál. A hálózat egyetlen új küldetést sem ad, amíg nem beszélsz velük."
    })) setup.translations[lang]["guard091.contractsSuspended"] = words;
    if(setup.WorldTimeHooks)setup.WorldTimeHooks.register("guardJustice091",()=>C.advanceGuard091(),17);
    C.guardActive091=function(person){
        if(!person || person.alive===false || person.occupation!=="guard"
            || Number(person.age)<18 || Number(person.state?.currentLocation)!==Number(setup.WorldState.locationId()))return [];
        return C.guardCases091().filter(item => (
            !["convicted","acquitted","unresolved"].includes(item.status) ||
            (item.status === "convicted" && Number(item.custodyMinutes || 0) > 0))
            && (item.locationId===Number(setup.WorldState.locationId())
                || Number(setup.WorldState.locationId())===1)).sort((a,b)=>b.day-a.day).slice(0,3);
    };
    C.guardHearing091=function(item,guard,choice) {
        if(!item || item.status!=="summons" || item.suspectId!=="player"
            || !["admit","contest"].includes(choice) || !C.guardActive091(guard).includes(item))return null;
        const independent=(item.interviews||[]).filter(x=>x.identified).length;
        const defense=choice==="contest" && setup.InteractionResolution.resolve(guard,{
            action:"guardJustice091Statement",context:"social",difficulty:13+independent*2,
            skills:["persuasion","reasoning","observation"],randomRange:9,threshold:0,slope:2});
        // The guard takes a statement. A separate living Council official
        // evaluates it at least two days later. Nobody is teleported.
        item.status="awaitingVerdict";item.response=choice;
        item.defenseSucceeded=Boolean(defense?.success);
        item.statementDay=U.day();
        if(setup.EventLedger)setup.EventLedger.emit({
            id:`${item.id}:statement`,source:"underworldSociety073",family:"underworldInvestigation",
            type:"guardStatement091",actorIds:[guard.id],witnessIds:[guard.id],knownTo:["player"],
            locationId:Number(setup.WorldState.locationId()),
            truth:{caseId:item.id,response:choice,evidenceCount:independent}
        });
        setup.GameTime.advance(45,{source:"guard-statement",spontaneousOpportunity:false});
        return {text:setup.t("guard091.statement"),chronicle:true};
    };
    C.serveCustody091=function(item,guard){
        if(!item || item.status!=="convicted" || Number(item.custodyMinutes||0)<=0 ||
            !C.guardActive091(guard).includes(item))return null;
        const duration=Math.max(0,Number(item.custodyMinutes));
        item.custodyMinutes=0;
        item.custodyServed=true;
        item.custodyServedDay=U.day();
        // A player action, not a nightly background operation: the person
        // appears at the guard post, serves their penalty and returns.
        setup.GameTime.advance(duration,{source:"detention",spontaneousOpportunity:false});
        return {text:setup.t("guard091.served"),chronicle:true};
    };
    setup.ConversationProviders.register({id:"guard-justice-091",priority:39,
        actionGroups(person) {
            const items=C.guardActive091(person);
            return items.length?[{headingKey:"conversation.category.discussion",actions:
                items.flatMap(item=>item.status==="summons" ? [
                    {id:`guard091:admit:${item.id}`,labelKey:"guard091.admit",cssClass:"is-discussion"},
                    {id:`guard091:contest:${item.id}`,labelKey:"guard091.contest",cssClass:"is-discussion"}
                ]:item.status==="convicted" ? [
                    {id:`guard091:serve:${item.id}`,labelKey:"guard091.serve",cssClass:"is-discussion"}
                ]:[{id:`guard091:ask:${item.id}`,labelKey:"guard091.ask",cssClass:"is-discussion"}])}]:[];
        },
        resolveAction(person,id) {
            const match=/^guard091:(ask|admit|contest|serve):(guard090:[^:]+:.+)$/.exec(String(id));
            if(!match)return undefined;
            const item=C.guardActive091(person).find(row=>row.id===match[2]);
            if(!item)return {text:setup.t("guard091.unavailable"),chronicle:false};
            if(match[1]==="serve")return C.serveCustody091(item,person);
            if(match[1]==="ask"){
                const event=setup.EventLedger.findRecord(`${item.id}:opened`);
                const text=setup.t(["awaitingVerdict","awaitingJudge"].includes(item.status)
                    ?"guard091.pending":item.status==="interviews"?"guard091.questioning":"guard091.opened");
                // This public description never includes evidence, an informant
                // identity, secret casting or the name of a private suspect.
                return {text,chronicle:false,_guard091:{eventId:event?.id,
                    visibleText:text,personId:person.id,observed:false}};
            }
            return C.guardHearing091(item,person,match[1]);
        }
    });
    for(const [lang,words] of Object.entries({
        fr:{serve:"Se présenter aux gardes pour purger sa peine",served:"« Vous avez purgé votre peine. Vous êtes libre de partir. »",pending:"« L'audience est en attente d'une décision. »",statement:"« Votre déclaration est enregistrée. Une autorité du Conseil examinera les preuves. »"},
        en:{serve:"Report to the guards to serve your sentence",served:"“Your sentence has been served. You are free to leave.”",pending:"“The hearing is awaiting a decision.”",statement:"“Your statement is on record. A Council official will review the evidence.”"},
        es:{serve:"Presentarse ante la guardia para cumplir la condena",served:"«Ha cumplido su condena. Puede marcharse». ",pending:"«La audiencia está pendiente de una decisión». ",statement:"«Su declaración queda registrada. Una autoridad del Consejo examinará las pruebas». "},
        hu:{serve:"Jelentkezni az őröknél a büntetés letöltésére",served:"„Letöltötte a büntetését. Szabadon távozhat.”",pending:"„A meghallgatás még döntésre vár.”",statement:"„A vallomását felvettük. A Tanács egyik tisztviselője megvizsgálja a bizonyítékokat.”"}
    }))for(const [key,value] of Object.entries(words)) setup.translations[lang][`guard091.${key}`]=value;
    C.observeGuard091=function(result,visibleText,person) {
        const m=result?._guard091;
        if(!m || m.observed || m.personId!==person?.id || m.visibleText!==visibleText
            || !setup.EventLedger.findRecord(m.eventId))return false;
        m.observed=true;
        return setup.EventLedger.teach(m.eventId,"player",{key:"guard091.opened",
            sourceId:person.id,evidenceKind:"officialStatement",firsthand:true,
            level:1,reliability:"officialAccount"});
    };
    for(const [lang,lines] of Object.entries({
        fr:{ask:"Se renseigner sur une mort violente",opened:"« Une personne est morte violemment. Nous examinons encore les lieux. Ne confondez pas rumeur et preuve. »",questioning:"« Nous avons entendu des témoins, mais leurs paroles ne constituent pas encore un verdict. »",admit:"Reconnaître les faits devant les gardes",contest:"Demander une audience et contester les preuves",noJudge:"Aucune autorité habilitée ne peut tenir l'audience actuellement.",guilty:"Une audience a eu lieu. La culpabilité est retenue ; {fine} jetons sont prélevés. Une partie peut indemniser la famille, le reste rejoint la caisse des gardes.",cleared:"Après l'audience, les preuves ne suffisent pas à vous condamner.",unavailable:"Cette affaire ne peut pas être examinée ici."},
        en:{ask:"Ask about a violent death",opened:"“Someone died violently. We are still examining the scene. Rumour is not proof.”",questioning:"“We have heard witnesses, but testimony is not yet a verdict.”",admit:"Admit responsibility to the guards",contest:"Request a hearing and challenge the evidence",noJudge:"No authorised official is currently available for a hearing.",guilty:"A hearing was held. Guilt was established; {fine} tokens were collected. Compensation goes to family when possible, and the rest to the guards’ fund.",cleared:"After the hearing, the evidence was not enough to convict you.",unavailable:"This case cannot be heard here."},
        es:{ask:"Preguntar por una muerte violenta",opened:"«Alguien murió de forma violenta. Todavía examinamos el lugar. Un rumor no es una prueba».",questioning:"«Hemos escuchado a los testigos, pero sus palabras todavía no son un veredicto».",admit:"Reconocer los hechos ante la guardia",contest:"Solicitar una audiencia y cuestionar las pruebas",noJudge:"No hay autoridad disponible para celebrar la audiencia.",guilty:"Se celebró una audiencia. Se demostró la culpabilidad y se cobraron {fine} fichas. Una parte puede indemnizar a la familia y el resto va a la caja de la guardia.",cleared:"Tras la audiencia no hubo pruebas suficientes para condenarte.",unavailable:"Este asunto no puede tratarse aquí."},
        hu:{ask:"Érdeklődni egy erőszakos halálesetről",opened:"„Valaki erőszakos halált halt. Még vizsgáljuk a helyszínt. A pletyka nem bizonyíték.”",questioning:"„Tanúkat hallgattunk meg, de a vallomás még nem ítélet.”",admit:"Beismerni a tetteket az őröknek",contest:"Meghallgatást kérni és vitatni a bizonyítékokat",noJudge:"Jelenleg nincs illetékes tisztviselő a meghallgatáshoz.",guilty:"Meghallgatás után bűnösséget állapítottak meg. {fine} zsetont beszedtek. Ebből a család is kaphat kártérítést, a többi az őrség pénztárába kerül.",cleared:"A meghallgatás után nem volt elég bizonyíték az elítéléshez.",unavailable:"Itt nem lehet foglalkozni ezzel az üggyel."}
    }))for(const [key,text] of Object.entries(lines))setup.translations[lang][`guard091.${key}`]=text;
    for (const [lang,line] of Object.entries({
        fr:{statement:"Les gardes recueillent votre déclaration. Le Conseil examinera les preuves dans les jours qui viennent.",pending:"« Nous attendons la décision du Conseil. Une déclaration n'est pas un verdict. »"},
        en:{statement:"The guards take your statement. The Council will weigh the evidence in the coming days.",pending:"“We are waiting for the Council's decision. A statement is not a verdict.”"},
        es:{statement:"Los guardias toman su declaración. El Consejo valorará las pruebas en los próximos días.",pending:"«Esperamos la decisión del Consejo. Una declaración no es un veredicto»."},
        hu:{statement:"Az őrök felveszik a vallomást. A Tanács a következő napokban mérlegeli a bizonyítékokat.",pending:"„A Tanács döntésére várunk. A vallomás nem ítélet.”"}
    })) for(const [key,value] of Object.entries(line))setup.translations[lang][`guard091.${key}`]=value;
    C.hit = function (person, choice) {
        const m = C.active(person, "hit");
        if (!m || !["kill","spare"].includes(choice)) return { text:setup.t("underworld070.unavailable") };
        if (m.lastAttemptDay === U.day()) return { text:setup.t("underworld.mission.dailyLimit") };
        m.lastAttemptDay = U.day();
        setup.GameTime.advance(choice === "kill" ? 75 : 30, { source:"social", spontaneousOpportunity:false });
        if (choice === "spare") {
            C.settled(m, "hit", 0, 0, "spared");
            setup.SocialActions.changeRelation(person, { familiarity:4, trust:6, fear:3 });
            if (setup.NPCMemory) setup.NPCMemory.record(person, {
                source:`underworld070:spared:${m.id}`, type:"playerWarnedThreat", valence:1,
                weight:7, tags:["danger", "mercy"] });
            return { text:setup.t("underworld070.spared", { name:U.name(person) }) };
        }
        const result = setup.InteractionResolution.resolve(person, { action:"underworldContract070",
            context:"physical", difficulty:17, skills:["stealth","combat","agility"],
            randomRange:12, threshold:0, slope:2 });
        if (!result.success || !U.adult(person)) {
            U.failOperation(m, person, "hit", { quiet: true });
            return { text:setup.t("underworld070.hitFailed", { name:U.name(person) }) };
        }
        if (!setup.NPCState.markDead(person, "underworldContract070")) return { text:setup.t("underworld070.unavailable") };
        C.settled(m, "hit", 0, 0, "killed");
        C.familyImpact(person, 0, "hit", false);
        C.guardInquiry090(person,m.id);
        const network = setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network) network.heat = Math.min(100,network.heat + 15);
        setup.Reputation.district.change(10,-4,"underworldContract070");
        return { text:setup.t("underworld070.hitDone", { name:U.name(person) }) };
    };
    const previousReport = U.reportMission;
    U.reportMission = function () {
        const s = U.ensure(), m = s.mission;
        if (!m || (!C.isDebt(m.kind) && m.kind !== "hit")) return previousReport.call(U);
        if (!(U.barOpen() || (U.meetingAtUpper && U.meetingAtUpper())) || s.status !== "member" || !m.done) return false;
        if (m.outcome === "unpaid" || m.outcome === "spared") {
            const boss = U.boss();
            s.jobsFailed++;
            if (boss) setup.SocialActions.changeRelation(boss,{ trust:-3, respect:-2 });
            U.emit("moralReport070", [s.bossId, m.targetId], {
                kind:m.kind, outcome:m.outcome, missionId:m.id, remunerated:false }, s.bossId ? [s.bossId] : []);
            s.mission = null; U.syncTask();
            U.message("underworld070.reportNoPay", {}, "neutral"); return true;
        }
        if (m.kind === "hit" && m.outcome === "killed") {
            const boss = U.boss(), reward = 18 + s.grade * 2;
            const accounts = setup.UnderworldSociety?.state?.();
            if (!accounts || Number(accounts.treasury || 0) < reward) {
                U.message("underworld089.contract.noFunds", {reward}, "bad");
                return false; // The unpaid report stays pending; never mint a reward.
            }
            accounts.treasury -= reward;
            setup.Economy.credit(reward);
            s.jobsCompleted++; s.crimes++;
            if (boss) setup.SocialActions.changeRelation(boss, { familiarity:3, trust:2, respect:2 });
            U.emit("moralReport070", [s.bossId, m.targetId], {
                kind:m.kind, outcome:m.outcome, missionId:m.id, paidToPlayer:reward }, s.bossId ? [s.bossId] : []);
            s.mission = null; U.syncTask();
            U.message("underworld070.hitPaid", { reward }, "good"); return true;
        }
        const was = m.outcome, kind = m.kind, person = U.person(m.targetId);
        const ok = previousReport.call(U);
        if (ok) {
            if (was === "covered" && U.adult(person)) {
                setup.SocialActions.changeRelation(person,{familiarity:5,trust:9,affinity:6,resentment:-3});
                if (setup.NPCMemory) setup.NPCMemory.record(person,{source:`underworld070:covered:${m.id}`,
                    type:"playerPaidForMe",valence:1,weight:8,tags:["kindness","money","obligation"]});
            } else if (["collected","stripped"].includes(was)) s.crimes++;
        }
        return ok;
    };
    const previousRender = U.renderMission;
    U.renderMission = function (content) {
        previousRender.call(U, content);
        const s = U.ensure();
        if (s.status !== "member") return;
        if (s.mission && (C.isDebt(s.mission.kind) || s.mission.kind === "hit")) {
            const m = s.mission;
            if (!m.done) U.renderText(content, m.kind === "hit"
                ? "underworld070.mission.hitDetails" : "underworld070.mission.details",
                { name:U.name(U.person(m.targetId)), amount:m.demand || 0 });
            return;
        }
        if (s.mission) return;
        U.renderText(content, "underworld070.meeting.more");
        for (const kind of ["levy","protection","escortLevy","hit"]) {
            if (s.grade < C.minGrade[kind]) continue;
            U.button(content,"underworld.mission."+kind,()=>U.startMission(kind));
        }
    };
    C.latestFamilyEvent = function (person) {
        if (!person || person.alive === false || !setup.EventLedger) return null;
        const events = setup.EventLedger.forActor(person.id, {
            internal:true, sinceDay:Math.max(1,U.day()-28), limit:16
        });
        return events.filter(e=>["householdAftermath070","familyStrain073"].includes(e.type)).slice(-1)[0] || null;
    };
    C.familyReply = function (person) {
        const e = C.latestFamilyEvent(person);
        if (!e) return { text: setup.t("underworld070.unavailable") };
        const relative = (e.truth.victimId || (e.type === "familyStrain073" && e.actorIds?.[0])) !== person.id;
        const loss = e.truth.kind === "hit";
        const choice = Math.abs(setup.NPC.stringHash(String(person.id)+String(e.id))) % 2;
        const key = loss ? "underworld070.family.missing." + choice
            : relative ? "underworld070.family.household." + choice : "underworld070.family.victim." + choice;
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return { text:setup.t(key) };
    };
    if (setup.ConversationProviders && setup.ConversationProviders.register) setup.ConversationProviders.register({
        id:"underworld070", priority:43,
        actionGroups(person) {
            const m = C.active(person);
            const actions = [];
            if (C.latestFamilyEvent(person)) actions.push({id:"underworld070:family",
                labelKey:"underworld070.choice.family",cssClass:"is-discussion"});
            if (!m) return actions.length ? [{headingKey:"conversation.category.discussion",actions}]:[];
            const choices = C.isDebt(m.kind)
                ? ["cover", "press", "postpone", "report"].map(choice => ({
                    id: `underworld070:${choice}`, labelKey: `underworld070.choice.${choice}`,
                    cssClass: choice === "press" ? "is-devious" : "is-discussion"
                }))
                : ["kill", "spare"].map(choice => ({
                    id: `underworld070:${choice}`, labelKey: `underworld070.choice.${choice}`,
                    cssClass: choice === "kill" ? "is-hostile" : "is-discussion"
                }));
            actions.push(...choices);
            return [{headingKey:"conversation.category.discussion",actions}];
        },
        resolveAction(person,id) {
            const choice=String(id||"").replace("underworld070:","");
            if (!String(id||"").startsWith("underworld070:")) return undefined;
            if (choice === "family") return C.familyReply(person);
            return ["cover","press","postpone","report"].includes(choice)
                ? C.collect(person,choice) : C.hit(person,choice);
        }
    });
})(setup.UnderworldConsequences);
