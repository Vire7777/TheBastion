"use strict";

/* SOUPIR I: the newcomer can hear about injustice without possessing either
 * the truth or a voice anyone will heed. This is a small, actor-grounded
 * intervention layer over EventLedger, Rumours and PowerLevers, NOT a quest
 * generator and NOT a second copy of the social simulation. Every allegation
 * references an existing adult-to-adult fact. A false allegation is permitted;
 * a rumour, a first-person statement, and inspected evidence remain distinct.
 * The world decides some disputes without the player. */
setup.NarrativeOpportunities = setup.NarrativeOpportunities || {};
setup.NarrativeOpportunities.VERSION = 2;
setup.NarrativeOpportunities.MAX_ACTIVE = 4;
setup.NarrativeOpportunities.MAX_DECISIONS = 22;
setup.NarrativeOpportunities.ACTIVE_DAYS = 9;
setup.NarrativeOpportunities.SUPPORTED = Object.freeze(["wagePressure", "serviceDemand", "bedThreat", "secretThreat", "loan", "quarrel"]);
setup.NarrativeOpportunities.DAY_COST = Object.freeze({ inspect: 45, help: 15, report: 45, bargain: 30, silence: 30, confront: 30, redeem: 15, mediate: 30 });
setup.NarrativeOpportunities.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
setup.NarrativeOpportunities.roll = key => setup.RNG.unitFrom(`npc-opportunity:${String(key)}`);
setup.NarrativeOpportunities.text = (key, values = {}) => setup.t(`npc.opportunity.${key}`, values);
setup.NarrativeOpportunities.person = id => setup.NPCLife.person(id);
setup.NarrativeOpportunities.adult = id => setup.NPCLife.adult(setup.NarrativeOpportunities.person(id));
setup.NarrativeOpportunities.ensure = function () {
    const state = setup.WorldState.section("npcOpportunities", { version: 1, decisions: [] });
    if (!Array.isArray(state.decisions)) state.decisions = [];
    state.version = setup.NarrativeOpportunities.VERSION;
    return state;
};
setup.NarrativeOpportunities.decision = id => setup.NarrativeOpportunities.ensure().decisions.find(item => item.id === String(id)) || null;
setup.NarrativeOpportunities.mutable = function (id) {
    const N = setup.NarrativeOpportunities;
    const state = N.ensure();
    let entry = state.decisions.find(item => item.id === String(id));
    if (!entry) {
        entry = { id: String(id), level: 1, statement: null, verified: null, choice: null, outcome: null, used: [] };
        state.decisions.push(entry);
        if (state.decisions.length > N.MAX_DECISIONS) {
            const closed = state.decisions.findIndex(item => item.outcome);
            state.decisions.splice(closed >= 0 ? closed : 0, 1);
        }
    }
    return entry;
};
/* The allegation comes solely from *what was heard*, not record.truth. The
 * identity of the accusation is frozen in knowledge when the rumour is heard,
 * including cases where its attribution is malicious or simply wrong. */
setup.NarrativeOpportunities.caseFor = function (eventId) {
    const N = setup.NarrativeOpportunities;
    const id = String(eventId || "");
    const publicRumour = setup.Rumours.knowledge(`social:${id}`);
    const confidentialAccount = setup.NPCPrivate && setup.NPCPrivate.knownAllegation(id);
    const knowledge = publicRumour || confidentialAccount;
    const fact = setup.EventLedger.findRecord(id);
    if (!knowledge || !fact || fact.source !== "npcAutonomy") return null;
    const heard = knowledge.lastValues || {};
    // Saves made before this module carried only the public rumour key.
    // Reconstruct the allegation from that key, never from secret event truth.
    const publicKey = String(knowledge.lastKey || "");
    const kind = String(heard.claimKind || N.SUPPORTED.find(type =>
        publicKey === `npc.autonomy.rumour.${type}`) || "");
    const actorId = String(heard.actorId || ""), targetId = String(heard.targetId || "");
    if (!N.SUPPORTED.includes(kind) || actorId === targetId || !N.adult(actorId) || !N.adult(targetId)) return null;
    const decision = N.decision(id);
    const age = N.day() - Number(fact.day);
    // If an NPC settled the dispute, player cannot resurrect a real pressure;
    // false rumours can still be challenged during their short public life.
    const actual = setup.PowerLevers.state().pending.find(item => item.id === id);
    const ended = Boolean(actual && actual.resolved);
    const debt = kind === "loan" && setup.NPCLife.getStatus(N.person(targetId), "indebted");
    const debtClosed = kind === "loan" && (!debt || debt.toId !== actorId || Number(debt.amount) <= 0);
    const actionable = age >= 0 && age <= N.ACTIVE_DAYS && !ended && !debtClosed && !(decision && decision.outcome);
    return { id, day: fact.day, kind, actorId, targetId,
        actor: N.person(actorId), target: N.person(targetId), age,
        level: decision ? Number(decision.level) || 1 : 1,
        statement: decision && decision.statement || null,
        victimCorroborated: Boolean(decision && decision.victimCorroborated),
        statements: decision && Array.isArray(decision.statements) ? decision.statements : [],
        verified: decision && decision.verified || null,
        choice: decision && decision.choice || null,
        used: decision && Array.isArray(decision.used) ? decision.used : [],
        outcome: decision && decision.outcome || null,
        actionable, resolvedByOthers: (ended || debtClosed) && !(decision && decision.outcome),
        // No objective truth appears in this public object.
        claimText: setup.t(knowledge.lastKey || `npc.autonomy.rumour.${kind}`, heard),
        fact, knowledge };
};
setup.NarrativeOpportunities.known = function (activeOnly = false) {
    const N = setup.NarrativeOpportunities;
    const names = Object.keys(setup.Rumours.ensure().knowledge).filter(id => id.startsWith("social:"))
        .map(id => id.slice(7));
    if (setup.NPCPrivate) names.push(...Object.keys(setup.NPCPrivate.state().allegations));
    const entries = Array.from(new Set(names)).map(id => N.caseFor(id)).filter(Boolean);
    const filtered = activeOnly ? entries.filter(item => item.actionable) : entries;
    return filtered.sort((a, b) => b.day - a.day || a.id.localeCompare(b.id))
        .slice(0, activeOnly ? N.MAX_ACTIVE : 18);
};
setup.NarrativeOpportunities.existingPressure = function (caseFile) {
    const pending = setup.PowerLevers.state().pending.find(item => item.id === caseFile.id);
    return pending && !pending.resolved && pending.holderId === caseFile.actorId
        && pending.victimId === caseFile.targetId ? pending : null;
};
setup.NarrativeOpportunities.levelLabel = caseFile =>
    setup.NarrativeOpportunities.text(caseFile.verified ? (caseFile.verified === "inconclusive" ? "uncertainEvidence"
        : "verifiedEvidence") : caseFile.level >= 2 ? "testimony" : "rumour");
/* A first evasive answer cannot permanently erase the second person's voice.
 * An adult can be asked again tomorrow, at most three times in one dispute.
 * No hidden witness is created; we only speak to actual participants. */
setup.NarrativeOpportunities.available = function (caseFile, personId = null) {
    const N = setup.NarrativeOpportunities;
    if (!caseFile || !caseFile.actionable) return [];
    const who = String(personId || "");
    if (who) {
        if (who !== caseFile.actorId && who !== caseFile.targetId) return [];
        const attempts = caseFile.statements.filter(item => item.speakerId === who);
        if (attempts.some(item => item.answer !== "evasive") || attempts.length >= 3
            || attempts.some(item => item.day === N.day())) return [];
        // An older v229 save had a single statement instead of attempts.
        if (!attempts.length && caseFile.statement && caseFile.statement.speakerId === who
            && (caseFile.statement.answer !== "evasive" || caseFile.statement.day === N.day())) return [];
        return ["question"];
    }
    const result = [];
    if (caseFile.kind === "wagePressure") {
        const atWorks = Number(setup.WorldState.locationId()) === Number(caseFile.target.workLocation);
        if (atWorks && caseFile.level >= 2 && !caseFile.verified) result.push("inspect");
        if (caseFile.level >= 2 && caseFile.verified !== "contradicts") result.push("help");
        if (caseFile.level >= 2) result.push("confront", "silence");
        result.push("report");
    } else if (caseFile.kind === "serviceDemand") {
        if (caseFile.level >= 2) result.push("help", "bargain");
        result.push("report");
    } else if (caseFile.kind === "bedThreat") {
        if (caseFile.level >= 2) result.push("help", "confront");
        result.push("report");
    } else if (caseFile.kind === "secretThreat") {
        if (caseFile.level >= 2) result.push("confront");
        // Anyone can denounce an alleged blackmailer, at the risk of revealing
        // that an accusation exists. The underlying secret is never shown.
        result.push("report");
    } else if (caseFile.kind === "loan") {
        result.push("redeem");
    } else if (caseFile.kind === "quarrel") {
        if (caseFile.level >= 2) result.push("mediate");
    }
    return result.filter(action => !caseFile.used.includes(action));
};
setup.NarrativeOpportunities.firsthand = function (eventId, speakerId, options = {}) {
    const N = setup.NarrativeOpportunities;
    const item = N.caseFor(eventId);
    if (!item || !item.actionable || !N.available(item, speakerId).includes("question"))
        return { text: N.text("unavailable") };
    const speaker = N.person(speakerId);
    if (!N.adult(speakerId) || !setup.NPCAutonomy.available(speaker)) return { text: N.text("unavailable") };
    const subject = speakerId === item.actorId ? "holder" : "victim";
    const realMatches = item.fact.type === item.kind;
    const bond = speaker.playerRelation || {};
    const fear = setup.NPCBehaviour.dimension(speaker, "fearfulness");
    const trust = Number(bond.trust) || 0;
    const choice = N.mutable(eventId);
    const attempts = Array.isArray(choice.statements) ? choice.statements : (choice.statements = []);
    const retries = attempts.filter(e => e.speakerId === speakerId).length;
    const roll = N.roll(`${eventId}:${speakerId}:statement:${N.day()}:${retries}`);
    const willing = subject === "victim" ? Math.max(0.30, Math.min(0.89, 0.66 + trust / 240 - fear / 450 + retries * .13))
        : Math.max(0.15, Math.min(0.75, 0.36 + trust / 250 + retries * .12));
    let statement = roll < willing ? (realMatches ? "supports" : "denies") : "evasive";
    if (statement === "supports" && subject === "holder" && roll > willing * 0.60) statement = "denies";
    const newStatement = { speakerId, answer: statement, day: N.day() };
    const tailored = statement === "supports" && ["loan", "quarrel", "bedThreat", "secretThreat"].includes(item.kind)
        ? `statement.${item.kind}.supports` : `statement.${statement}`;
    const visible = N.text(tailored, { name: setup.World.personName(speaker),
        other: setup.World.personName(speaker.id === item.actorId ? item.target : item.actor) });
    if (options.staged === true) return { text: visible, chronicle: false,
        _npcOpportunityTestimony242: { eventId, speakerId, answer: statement, text: visible,
            day: N.day(), attempt: retries, observed: false } };
    attempts.push(newStatement);
    choice.statement = statement !== "evasive" || !choice.statement ? newStatement : choice.statement;
    if (statement !== "evasive") choice.level = Math.max(2, choice.level);
    if (statement === "supports" && subject === "victim") choice.victimCorroborated = true;
    setup.EventLedger.teach(eventId, "player", { key: `npc.opportunity.statement.${statement}`,
        evidenceKind: statement === "evasive" ? "rumour" : "testimony",
        firsthand: statement !== "evasive", sourceId: speakerId, level: statement === "evasive" ? 1 : 2,
        values: { name: setup.World.personName(speaker) } });
    return { text: visible, chronicle: false };
};
setup.NarrativeOpportunities.observeTestimony = function (result, visibleText) {
    const N = setup.NarrativeOpportunities;
    const meta = result && result._npcOpportunityTestimony242;
    if (!meta || meta.observed || result.text !== String(visibleText || "") || meta.text !== result.text) return false;
    const caseFile = N.caseFor(meta.eventId);
    if (!caseFile || !caseFile.actionable || !N.adult(meta.speakerId)
        || ![caseFile.actorId, caseFile.targetId].includes(meta.speakerId)
        || Number(meta.day) !== N.day() || !N.available(caseFile, meta.speakerId).includes("question")) return false;
    const choice = N.mutable(meta.eventId);
    const attempts = Array.isArray(choice.statements) ? choice.statements : (choice.statements = []);
    // The reply has actually entered the conversation DOM; publish once.
    meta.observed = true;
    const statement = { speakerId: meta.speakerId, answer: meta.answer, day: N.day() };
    attempts.push(statement);
    choice.statement = meta.answer !== "evasive" || !choice.statement ? statement : choice.statement;
    if (meta.answer !== "evasive") choice.level = Math.max(2, Number(choice.level) || 1);
    if (meta.answer === "supports" && meta.speakerId === caseFile.targetId) choice.victimCorroborated = true;
    setup.EventLedger.teach(meta.eventId, "player", {
        key: `npc.opportunity.statement.${meta.answer}`, firsthand: meta.answer !== "evasive",
        evidenceKind: meta.answer === "evasive" ? "rumour" : "testimony",
        sourceId: meta.speakerId, level: meta.answer === "evasive" ? 1 : 2,
        values: { name: setup.World.personName(N.person(meta.speakerId)) }
    });
    return true;
};
setup.NarrativeOpportunities.emitChoice = function (item, action, outcome, additional = {}) {
    const N = setup.NarrativeOpportunities;
    const aid = (action==="help" || action==="redeem") && additional.socialImpact;
    const witnesses = aid ? [item.targetId, ...(action==="redeem" || additional.publicWitnessed ? [item.actorId] : [])] : [];
    // Only material help has a chance of being talked about, by someone who
    // actually experienced it. Small gifts never broadcast reputation.
    const willTell = aid && additional.socialImpact!=="minor"
        && N.roll(`${item.id}:${action}:confide`) < (additional.socialImpact==="turning" ? 0.84 : 0.47);
    const record = setup.EventLedger.emit({
        id: `npc-opportunity:${item.id}:${action}`, source: "narrativeOpportunities",
        family: "residentRelations", type: `player${action[0].toUpperCase()}${action.slice(1)}`,
        threadId: item.fact.threadId, actorIds: [item.actorId, item.targetId],
        witnessIds:witnesses, knownTo: ["player"],
        truth: { referenceId: item.id, choice: action, outcome, ...additional },
        perceptions: { player: { key: `npc.opportunity.result.${outcome}`,
            values: { ...additional, amount: Number(additional.amount ?? additional.tokens ?? 0) } } },
        social:willTell ? [{ personId:item.targetId, kind:"gratitude",
            scene:action==="redeem" ? "debt" : "other" }] : []
    });
    if (record && setup.NPCLivedReactions) setup.NPCLivedReactions.noteChoice(item, record);
    return record;
};
setup.NarrativeOpportunities.relationship = function (caseFile, kind, aid = null) {
    const N = setup.NarrativeOpportunities;
    const victim = caseFile.target, holder = caseFile.actor;
    if (kind === "help") {
        setup.SocialActions.changeRelation(victim, aid?.relation || {trust:2,affinity:1,familiarity:1});
        // Giving a little money does not automatically anger a supervisor.
        // Only a witnessed, meaningful intervention can become a grievance.
    } else if (kind === "redeem") {
        setup.SocialActions.changeRelation(victim, aid?.relation || {trust:2,affinity:1,familiarity:1});
        setup.NPCLife.changeLink(holder.id, victim.id, { trust: 2, resentment: -2 });
    } else if (kind === "bargain") {
        setup.SocialActions.changeRelation(holder, { fear: 3, trust: -4, familiarity: 2 });
        setup.SocialActions.changeRelation(victim, { trust: -6, resentment: 4 });
    } else if (kind === "falseReport") {
        setup.SocialActions.changeRelation(holder, { trust: -12, resentment: 13 });
        setup.SocialActions.changeRelation(victim, { trust: -4, resentment: 3 });
    } else if (kind === "report") {
        setup.SocialActions.changeRelation(holder, { resentment: 8, trust: -6 });
        setup.SocialActions.changeRelation(victim, { trust: 4, familiarity: 2 });
    }
};
setup.NarrativeOpportunities.closePressure = function (item, outcome) {
    const pressure = setup.NarrativeOpportunities.existingPressure(item);
    if (!pressure) return false;
    pressure.resolved = true;
    pressure.resolvedDay = setup.NarrativeOpportunities.day();
    pressure.outcomeId = `npc-opportunity:${item.id}:${outcome}`;
    if (item.kind === "wagePressure" && item.target.state) item.target.state.socialWageDockUntil = setup.NarrativeOpportunities.day() - 1;
    return true;
};
/* Isolated choice effects: the caller still validates availability, then
 * supplies the same mutable decision and event context. */
setup.NarrativeOpportunities.actHelp = function ({ N, item, decision, markUsed, money, sameKind, action }) {
        const transfer = Math.min(item.kind === "wagePressure" ? 6 : 4, Math.max(0, setup.NPCEconomy.MAX_WALLET - setup.NPCAutonomy.wallet(item.target)));
        if (!transfer || money < transfer || !setup.Economy.pay(transfer)) return N.text("poor");
        const aid=setup.SocialFabric.assessMaterialHelp(item.target,{
            amount:transfer,beforeWallet:setup.NPCAutonomy.wallet(item.target),kind:"gift"});
        setup.NPCEconomy.profile(item.target).wallet += transfer;
        // Handing over rations' worth of tokens requires meeting the worker.
        // It is not a free action while bargaining costs half an hour.
        setup.GameTime.advance(N.DAY_COST.help, { source: "ambient", suppressEvents: true });
        markUsed();
        N.relationship(item, "help",aid);
        // No omniscient superior. They can only react when both workers are
        // physically at the player's location AND the handover is noticed.
        // Witnessing is seeded, stable on reload, and recorded in the deed.
        const location = setup.WorldState.locationId();
        const publiclyWitnessed = sameKind && item.actor && item.target
            && item.actor.state && item.target.state
            && Number(item.actor.state.currentLocation) === Number(location)
            && Number(item.target.state.currentLocation) === Number(location)
            && N.roll(`${item.id}:help-observed`) < 0.30;
        if (publiclyWitnessed && aid.impact!=="minor") {
            const a = item.actor.state;
            a.socialPlayerHelpVictimId = item.target.id;
            a.socialPlayerHelpUntilDay = N.day() + 30;
            a.socialPlayerHelpIncidentId = item.id;
        }
        decision.choice = "help";
        decision.helpDay = N.day();
        // An adult who was helped may later act differently towards a real
        // friend, colleague or neighbour. This is not an extra quest stage.
        // An ordinary gift does not force a later solidarity episode. Only
        // meaningful relief can sometimes change a future choice.
        decision.followUpDue = aid.impact==="minor" ? 0 :
            N.day() + 6 + Math.floor(N.roll(`${item.id}:help-followup`) * 10);
        // A gift alleviates hardship; it does not cancel the superior's power.
        N.emitChoice(item, action, "help", {
            amount: transfer, tokens: transfer, socialImpact:aid.impact,
            publicWitnessed: Boolean(publiclyWitnessed)
        });
        return N.text("result.help", { amount: transfer });
};

/* Isolated choice effects: the caller still validates availability, then
 * supplies the same mutable decision and event context. */
setup.NarrativeOpportunities.actReport = function ({ N, item, decision, markUsed, sameKind, action, reportScore }) {
        setup.GameTime.advance(N.DAY_COST.report, { source: "ambient", suppressEvents: true });
        markUsed();
        // The Bastion is not a fair court. An outsider's allegation is weak;
        // influence, evidence and institutional convenience can still condemn
        // an innocent, or protect a powerful abuser against real documents.
        const tier = Number(setup.NPC.OCCUPATIONS[item.actor.occupation]
            && setup.NPC.OCCUPATIONS[item.actor.occupation].tier) || 1;
        // Investigating should not strengthen a complaint that was disproven.
        // Yet even a documented falsehood may stick in this corrupt council.
        const evidential = item.verified === "supports" ? 0.19
            : item.verified === "contradicts" ? -0.30
            : item.statement && item.statement.answer === "denies" ? -0.09 : 0;
        const odds = Math.max(0.035, Math.min(0.79,
            0.10 + (item.level === 3 ? 0.23 : item.level === 2 ? 0.13 : 0.06)
            + evidential + (item.victimCorroborated ? 0.16 : 0)
            + reportScore / 430 - Math.max(0, tier - 2) * 0.055));
        const accepted = N.roll(`${item.id}:report`) < odds;
        const outcome = accepted ? (sameKind ? "upheld" : "wronglyUpheld") : "dismissed";
        decision.choice = "report";
        decision.outcome = outcome;
        if (accepted && sameKind) {
            item.actor.state = item.actor.state || {};
            item.actor.state.socialCensureVictimId = item.target.id;
            item.actor.state.socialCensureUntilDay = N.day() + 45;
            item.actor.state.socialCensureReasonId = item.id;
            setup.NPCState.setStatus(item.actor, "sanctioned", { untilDay: N.day() + 2,
                eventId: `npc-opportunity:${item.id}:report` });
            N.closePressure(item, "upheld");
            N.relationship(item, "report");
            // Restitution, if any, uses the holder's actual money.
            const prof = setup.NPCEconomy.profile(item.actor);
            const targetProf = setup.NPCEconomy.profile(item.target);
            const restitution = Math.min(4, Math.max(0, Math.floor(Number(prof.wallet) || 0)),
                Math.max(0, setup.NPCEconomy.MAX_WALLET - Math.floor(Number(targetProf.wallet) || 0)));
            prof.wallet -= restitution;
            targetProf.wallet += restitution;
        } else if (accepted && !sameKind) {
            // The institution CAN punish an innocent person on a lie. Unlike
            // a cosmetic reputation modifier, their two-day sanction affects
            // the same livelihood model as real wrongdoing.
            setup.NPCState.setStatus(item.actor, "sanctioned", { untilDay: N.day() + 2,
                eventId: `npc-opportunity:${item.id}:report` });
            item.actor.state = item.actor.state || {};
            item.actor.state.socialWageDockUntil = Math.max(Number(item.actor.state.socialWageDockUntil) || 0, N.day() + 1);
            N.relationship(item, "falseReport");
            setup.NPCLife.changeLink(item.actorId, item.targetId, { resentment: 5 });
            setup.Reputation.district.change(4, -4, "opportunityFalseAllegation");
        } else {
            N.relationship(item, "falseReport");
            if (!sameKind) setup.Reputation.district.change(4, -2, "opportunityBaselessClaim");
        }
        const reportRecord = N.emitChoice(item, action, outcome);
        // A confirmed complaint is a turning point even when the PLAYER,
        // not another resident, submitted it. Reuse the causal queue.
        if (accepted && sameKind && reportRecord && setup.NPCContinuity)
            setup.NPCContinuity.schedule({kind:"playerSanction",actor:item.target,
                target:item.actor},reportRecord,N.day());
        N.publishEnding(item, outcome);
        return N.text(`result.${outcome}`);
};

setup.NarrativeOpportunities.act = function (eventId, action) {
    const N = setup.NarrativeOpportunities;
    const item = N.caseFor(eventId);
    if (!item || !N.available(item).includes(action)) return N.text("unavailable");
    const decision = N.mutable(item.id);
    if (!Array.isArray(decision.used)) decision.used = [];
    const markUsed = () => { if (!decision.used.includes(action)) decision.used.push(action); };
    const money = Number(setup.Economy.tokens()) || 0;
    const sameKind = item.fact.type === item.kind;
    const reportScore = Math.max(0, Number(setup.Reputation.district.get(4)) || 0);
    if (action === "redeem") {
        const debt = setup.NPCLife.getStatus(item.target, "indebted");
        if (!debt || debt.toId !== item.actorId || Number(debt.amount) <= 0) return N.text("unavailable");
        const beforeDebt = Math.max(0,Number(debt.amount)||0);
        const amount = Math.min(beforeDebt, money,
            Math.max(0, setup.NPCEconomy.MAX_WALLET - setup.NPCAutonomy.wallet(item.actor)));
        if (amount <= 0 || !setup.Economy.pay(amount)) return N.text("poor");
        setup.NPCEconomy.profile(item.actor).wallet = Math.min(setup.NPCEconomy.MAX_WALLET,
            setup.NPCAutonomy.wallet(item.actor) + amount);
        debt.amount = Math.max(0, Number(debt.amount) - amount);
        if (debt.amount === 0) setup.NPCState.setStatus(item.target, "indebted", { clear: true });
        setup.GameTime.advance(N.DAY_COST.redeem, { source: "ambient", suppressEvents: true });
        markUsed(); decision.choice = "redeem";
        const aid=setup.SocialFabric.assessMaterialHelp(item.target,{
            amount,beforeWallet:setup.NPCAutonomy.wallet(item.target),
            debtBefore:beforeDebt,debtAfter:debt.amount,kind:"debt"});
        N.relationship(item, "redeem",aid);
        N.emitChoice(item, action, "redeemed", { amount, tokens: amount,
            remaining: debt.amount, debtCleared: aid.cleared, socialImpact:aid.impact });
        return N.text(aid.cleared ? "result.debtCleared" : "result.redeemed", { amount,remaining:debt.amount });
    }
    if (action === "mediate") {
        setup.GameTime.advance(N.DAY_COST.mediate, { source: "ambient", suppressEvents: true });
        markUsed(); decision.choice = "mediate";
        const willingness = setup.NPCBehaviour.dimension(item.actor, "compassion")
            + setup.NPCBehaviour.dimension(item.target, "compassion")
            + (Number(item.actor.playerRelation && item.actor.playerRelation.trust) || 0);
        const effective = N.roll(`${item.id}:mediate`) < Math.max(0.10, Math.min(0.83, willingness / 210));
        if (effective) {
            setup.NPCLife.changeLink(item.actorId, item.targetId, { resentment: -8, trust: 4 });
            setup.NPCLife.changeLink(item.targetId, item.actorId, { resentment: -8, trust: 4 });
        } else setup.NPCLife.changeLink(item.actorId, item.targetId, { resentment: 3 });
        N.emitChoice(item, action, effective ? "mediated" : "mediationFailed");
        return N.text(effective ? "result.mediated" : "result.mediationFailed");
    }
    if (action === "inspect") {
        setup.GameTime.advance(N.DAY_COST.inspect, { source: "ambient", suppressEvents: true });
        const chance = Math.min(0.94, 0.51 + setup.Rumours.effectiveSkill("reasoning") * 0.07
            + setup.Rumours.effectiveSkill("observation") * 0.035);
        markUsed();
        if (N.roll(`${item.id}:inspect`) >= chance) {
            decision.verified = "inconclusive";
            N.emitChoice(item, action, "inconclusive");
            return N.text("result.inconclusive");
        }
        decision.verified = sameKind ? "supports" : "contradicts";
        decision.level = 3;
        N.emitChoice(item, action, decision.verified);
        return N.text(`result.${decision.verified}`);
    }
    if (action === "help") return N.actHelp({ N, item, decision, markUsed, money, sameKind, action });
    if (action === "confront" || action === "bargain" || action === "silence") {
        setup.GameTime.advance(N.DAY_COST[action], { source: "ambient", suppressEvents: true });
        markUsed();
        const leverage = item.level * 12 + (item.verified === "supports" ? 22 : 0) + reportScore / 5;
        const compliance = N.roll(`${item.id}:${action}`) < Math.min(0.85, 0.17 + leverage / 120);
        if ((action === "bargain" || action === "silence") && compliance) {
            // Gain comes out of a real adult's wallet, never minted by story prose.
            const prof = setup.NPCEconomy.profile(item.actor);
            const amount = Math.min(3, Math.max(0, Math.floor(Number(prof.wallet) || 0)));
            if (amount > 0) { prof.wallet -= amount; setup.Economy.setTokens(money + amount); }
            N.relationship(item, "bargain");
            setup.Reputation.district.change(4, -2, "opportunityExtortion");
            decision.choice = action;
            N.emitChoice(item, action, action, { tokens: amount });
            return N.text(`result.${action}`, { amount });
        }
        decision.choice = action;
        if (compliance && sameKind && N.closePressure(item, "confronted")) {
            decision.outcome = "confronted";
            N.emitChoice(item, action, "confronted");
            N.publishEnding(item, "confronted");
            return N.text("result.confronted");
        }
        N.relationship(item, "falseReport");
        N.emitChoice(item, action, "threatened");
        return N.text("result.threatened");
    }
    if (action === "report") return N.actReport({ N, item, decision, markUsed, sameKind, action, reportScore });
    return N.text("unavailable");
};
/* The public outcome is a new *rumour*, not a magically acquired verdict.
 * It may be heard later even by a player who ignored the original case. */
setup.NarrativeOpportunities.publishEnding = function (caseFile, outcome) {
    const N = setup.NarrativeOpportunities;
    const target = caseFile.target, actor = caseFile.actor;
    return setup.Rumours.publishFact({
        id: `opportunity:end:${caseFile.id}`, source: "opportunityOutcome", day: N.day(),
        key: `npc.opportunity.ending.${outcome}`, values: {
            eventId: caseFile.id, actorId: actor.id, targetId: target.id,
            actor: setup.World.personName(actor), target: setup.World.personName(target)
        }, topics: ["social", "economy"], importance: 6, valence: -1, reliability: "rumoured",
        truth: "uncertain", scope: "local", originLocation: Number(target.workLocation) || Number(target.homeLocation) || 4,
        locations: [...new Set([Number(target.workLocation) || 4, Number(actor.workLocation) || 4])],
        durationDays: 12, gazetteVisibility: 0, recordPublication: false
    });
};
setup.NarrativeOpportunities.hearEnding = function (candidate) {
    const N = setup.NarrativeOpportunities;
    if (!candidate || candidate.source !== "opportunityOutcome") return false;
    const values = candidate.values || {};
    const person = N.person(values.targetId), other = N.person(values.actorId);
    if (!N.adult(values.targetId) || !N.adult(values.actorId)) return false;
    setup.NPC.revealPublicName(person);
    setup.NPC.revealPublicName(other);
    return true;
};
/* The social engine may resolve pressure by itself before this hook gets
 * its turn. A tiny durable marker prevents an old rumour from reopening a
 * settled case after the pressure queue has been compacted. */
setup.NarrativeOpportunities.markAutonomous = function (pressure, kind, outcomeId) {
    if (!pressure || !pressure.id) return false;
    const entry = setup.NarrativeOpportunities.mutable(pressure.id);
    if (!entry.outcome) {
        entry.outcome = String(kind);
        entry.outcomeId = String(outcomeId || "");
    }
    return true;
};
setup.NarrativeOpportunities.onDay = function () {
    const N = setup.NarrativeOpportunities;
    if (!setup.WorldState.hasSeenMap()) return 0;
    const day = N.day();
    let total = 0;
    // Operates on the *actual* pressure queue, before NPCAutonomy prunes it.
    for (const pressure of setup.PowerLevers.state().pending) {
        if (pressure.resolved || day < pressure.day + 7 || day > pressure.day + 9) continue;
        const holder = N.person(pressure.holderId), victim = N.person(pressure.victimId);
        if (!N.adult(pressure.holderId) || !N.adult(pressure.victimId)) continue;
        const compassion = setup.NPCBehaviour.dimension(victim, "compassion");
        const courage = Number(victim.personality && victim.personality.courage) || 45;
        const roll = N.roll(`${pressure.id}:autonomous`);
        const kind = roll < 0.22 + courage / 450 ? "resistPressure"
            : roll < 0.40 + compassion / 550 ? "reportPressure" : "submitPressure";
        const record = setup.NPCAutonomy.perform({ actor: victim, target: holder, kind,
            leverage: pressure.leverage, pressureId: pressure.id,
            link: setup.NPC.getLink(victim, holder.id) }, day);
        if (record) {
            const fact = setup.EventLedger.findRecord(pressure.id);
            if (fact) N.publishEnding({ id: fact.id, actor: holder, target: victim }, kind);
            total++;
        }
    }
    return total;
};
setup.NarrativeOpportunities.openCase = function (id) {
    const N = setup.NarrativeOpportunities;
    setup.GameModal.open(N.text("title"), content => {
        const draw = feedback => {
            content.replaceChildren();
            const caseFile = N.caseFor(id);
            const label = (tag, value, cls) => {
                const e = document.createElement(tag);
                e.textContent = value;
                if (cls) e.className = cls;
                content.appendChild(e);
                return e;
            };
            if (!caseFile) { label("p", N.text("unavailable")); return; }
            label("p", caseFile.claimText, "npc-notebook-fact");
            label("p", N.text("status", { source: N.levelLabel(caseFile), day: caseFile.day }), "resident-echo-note");
            if (caseFile.victimCorroborated) label("p", N.text("admissible"), "resident-echo-note");
            const location = Number(caseFile.fact.locationId) || Number(caseFile.target.workLocation) || 4;
            label("p", N.text("trace", { location: setup.t(`bastion.map.location.${location}`) }), "resident-echo-note");
            if (caseFile.statements.some(item => item.answer === "evasive"))
                label("p", N.text("tryAgain"), "resident-echo-note");
            if (feedback) label("p", feedback, "npc-notebook-fact");
            if (!caseFile.actionable) {
                label("p", N.text("closed"));
                return;
            }
            if (caseFile.level < 2 && ["wagePressure", "serviceDemand", "bedThreat", "secretThreat"].includes(caseFile.kind))
                label("p", N.text("noWitness"), "resident-echo-note");
            for (const action of N.available(caseFile)) {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "npc-notebook-person";
                const minutes = N.DAY_COST[action];
                button.textContent = N.text(`action.${action}`, { minutes: minutes || 0 });
                button.addEventListener("click", () => draw(N.act(id, action)));
                content.appendChild(button);
            }
        };
        draw(null);
    }, "npc-opportunities-modal");
};
/* In the informational notebook, the list is deliberately limited. An opened
 * case uses a *separate writable modal*, so modifying the world still triggers
 * the durable-save commit in the real browser. */
setup.NarrativeOpportunities.renderNotebook = function (root) {
    const N = setup.NarrativeOpportunities;
    const active = N.known(true);
    if (!active.length) return;
    const heading = document.createElement("h4");
    heading.textContent = N.text("activeCases");
    root.appendChild(heading);
    for (const item of active) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "npc-notebook-person";
        button.textContent = N.text("notebookItem", {
            target: setup.World.personName(item.target), source: N.levelLabel(item), day: item.day
        });
        button.addEventListener("click", () => N.openCase(item.id));
        root.appendChild(button);
    }
};
setup.ConversationProviders.register({
    id: "npc-narrative-opportunities", priority: 22,
    actionGroups(person) {
        if (!setup.NPCLife.adult(person)) return [];
        const cases = setup.NarrativeOpportunities.known(true);
        const relevant = cases.filter(item => setup.NarrativeOpportunities.available(item, person.id).includes("question")).slice(0, 3);
        return relevant.length ? [{ headingKey: "conversation.category.discussion", actions: relevant.map(item => ({
            id: `npcOpportunity:question:${item.id}`,
            label: setup.NarrativeOpportunities.text("action.questionAbout", { name: setup.World.personName(item.actorId === person.id ? item.target : item.actor) }),
            cssClass: "is-discussion" })) }] : [];
    },
    resolveAction(person, actionId) {
        const prefix = "npcOpportunity:question:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.NarrativeOpportunities.firsthand(String(actionId).slice(prefix.length), person.id, { staged: true });
    }
});
/* A player intervention is remembered by the person who actually received
 * it, even after the public rumour has expired. The dialogue names a genuine
 * dated gift; it does not infer the victim's unspoken feelings. */
setup.NarrativeOpportunities.remembered = function (person) {
    if (!setup.NPCLife.adult(person)) return null;
    const N = setup.NarrativeOpportunities;
    const memories = N.ensure().decisions.filter(decision => decision.choice === "help"
        && N.day() - Number(decision.helpDay || 0) >= 2 && N.day() - Number(decision.helpDay || 0) <= 65)
        .map(decision => ({ decision, record: setup.EventLedger.findRecord(`npc-opportunity:${decision.id}:help`),
            original: setup.EventLedger.findRecord(decision.id) }))
        .filter(pair => pair.record && pair.original && pair.original.truth
            && String(pair.original.truth.targetId) === String(person.id));
    return memories.sort((a, b) => b.record.day - a.record.day)[0] || null;
};
setup.NarrativeOpportunities.remember = function (person, eventId) {
    const found = setup.NarrativeOpportunities.remembered(person);
    if (!found || found.decision.id !== eventId) return { text: setup.NarrativeOpportunities.text("unavailable") };
    const amount = Math.max(0, Number(found.record.truth && found.record.truth.tokens) || 0);
    const wary = setup.NPCBehaviour.dimension(person, "fearfulness") > 65;
    const individual = setup.NPCLivedReactions && setup.NPCLivedReactions.rememberHelp(person, found);
    return { text: individual || setup.NarrativeOpportunities.text(wary ? "memory.wary" : "memory.help", {
        amount, day: found.record.day }), chronicle: false };
};
setup.ConversationProviders.register({
    id: "npc-intervention-memory", priority: 24,
    actionGroups(person) {
        const found = setup.NarrativeOpportunities.remembered(person);
        return found ? [{ headingKey: "conversation.category.discussion", actions: [{
            id: `npcOpportunity:remember:${found.decision.id}`,
            label: setup.NarrativeOpportunities.text("action.remember"), cssClass: "is-discussion"
        }] }] : [];
    },
    resolveAction(person, actionId) {
        const prefix = "npcOpportunity:remember:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.NarrativeOpportunities.remember(person, String(actionId).slice(prefix.length));
    }
});
setup.WorldTimeHooks.register("npcNarrativeOpportunities", () => setup.NarrativeOpportunities.onDay(), 22);

for (const [language, value] of Object.entries({
    fr: "La victime a témoigné directement. Votre plainte peut être instruite, sans garantie d'un verdict équitable.",
    en: "The victim spoke firsthand. Your complaint can be heard, but a fair ruling is not guaranteed.",
    es: "La víctima ha declarado directamente. La denuncia puede examinarse, pero no garantiza un fallo justo.",
    hu: "Az érintett közvetlenül vallott. A panaszt meghallgathatják, de az igazságos döntés nem biztos."
})) setup.translations[language]["npc.opportunity.admissible"] = value;
