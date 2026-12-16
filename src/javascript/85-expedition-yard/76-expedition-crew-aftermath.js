"use strict";
/* =========================================================
   SOUPIR: THE BASTION — EXPEDITIONS THAT LIVE, THE RETURN (v0.4.0)
   =========================================================
   What the field scenes of 74b-expedition-crew-acts.js leave in the Bastion,
   applied once, after the official release of the crew:
   - companions who left (deserted, fled, went with the raiders) stay away a
     few days, then come back with what they think of the player;
   - every choice about a companion becomes a remembered deed (WorldMemory);
   - the dead are mourned by the existing machinery, and their close family
     waits for the player to tell them how it happened (a scene in the city);
   - the pègre pays for its package or its tip, or makes the player pay.
   The pègre also offers caravan work at the lower bar: escorting a convoy that
   pays for protection, or robbing one, with a price for every choice. */
(() => {
    const Y = setup.ExpeditionYard, F = Y && Y.Field364, P = setup.ExpeditionLab;
    if (!Y || !F || !P || !P.acts040 || setup.ExpeditionAftermath) return;
    const EA = setup.ExpeditionAftermath = {};
    const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
    const day = () => Math.max(1, num(setup.WorldState.currentDay(), 1));
    const hour = () => num(setup.WorldState.get("hour", 12), 12);
    const T = (key, values) => setup.t(`exp040.${key}`, values || {});
    const nameOf = p => p ? (setup.World && setup.World.personName ? setup.World.personName(p) : [p.firstName, p.lastName].filter(Boolean).join(" ")) : "";
    const person = id => id && setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
    const alive = p => Boolean(p && p.alive !== false);
    const sex = p => p && p.sex ? p.sex : "male";
    const roll = (seed, salt) => (setup.RNG && setup.RNG.hash ? setup.RNG.hash(`${seed}:${salt}`) : 7) % 100;

    EA.state = function () {
        const s = setup.WorldState.section("expeditionAftermath041", { version: 1, family: [], lastJobDay: 0, jobs: 0, raids: 0, escorts: 0, serial: 0 });
        if (!Array.isArray(s.family)) s.family = [];
        for (const k of ["lastJobDay", "jobs", "raids", "escorts", "serial"]) s[k] = Math.max(0, Math.floor(num(s[k])));
        return s;
    };

    /* Deeds on the road: [scene, kind] for the companion concerned. */
    EA.DEEDS = Object.freeze({
        theftCovered: ["expeditionTheftCovered", "leverage"],
        theftDenounced: ["expeditionTheftDenounced", "grudge"],
        theftDenied: ["expeditionTheftDenied", "grudge"],
        theftConfronted: ["expeditionTheftConfronted", "respect"],
        doseGiven: ["expeditionDoseGiven", "leverage"],
        cravingRestrained: ["expeditionCravingRestrained", "grudge"],
        cravingCalmed: ["expeditionCravingCalmed", "respect"],
        selloutExposed: ["expeditionSelloutExposed", "grudge"],
        selloutDenied: ["expeditionSelloutDenied", "grudge"],
        desertLetGo: ["expeditionDesertLetGo", "gratitude"],
        desertTracked: ["expeditionDesertTracked", "grudge"]
    });
    /* Every scene the return can leave in memory (named in the four languages). */
    EA.SCENES = Object.freeze([...Object.values(EA.DEEDS).map(x => x[0]), "expeditionBodyCarried", "expeditionBodyLeft",
        "expeditionNewsTruth", "expeditionNewsMercy", "expeditionNewsShare", "expeditionNewsAvoided",
        "pegreRefused", "pegreDenounced", "pegreBetrayed", "convoyBetrayed", "caravanRobbed", "caravanBeaten", "caravanDriverKilled"]);

    const deed = (scene, kind, people, extra) => {
        if (!setup.WorldMemory || typeof setup.WorldMemory.deed !== "function") return null;
        return setup.WorldMemory.deed(Object.assign({ scene, kind, people: people.filter(alive), witnesses: 0, witnessKind: null }, extra || {}));
    };
    const changeLink = (a, b, delta) => {
        if (!alive(a) || !alive(b) || a.id === b.id || !setup.NPCLife || typeof setup.NPCLife.changeLink !== "function") return;
        if (setup.NPC.getLink && setup.NPC.getLink(a, b.id) && setup.NPC.getLink(a, b.id).secret) return;
        setup.NPCLife.changeLink(a.id, b.id, delta);
    };
    const away = (p, days, reason) => {
        p.state = p.state || {};
        p.state.storyUnavailableUntilDay = Math.max(num(p.state.storyUnavailableUntilDay), day() + days);
        p.state.storyUnavailableReason = reason;
    };
    const fine = (p, amount) => {
        const profile = setup.NPCEconomy && setup.NPCEconomy.profile ? setup.NPCEconomy.profile(p) : null;
        if (profile) profile.wallet = Math.max(0, num(profile.wallet) - amount);
    };
    const note = (list, key, values) => list.push({ type: "act040", key, values: values || {} });

    /* ---------- the player's own body ---------- */

    const oldBefore = F.applyBeforeTime;
    F.applyBeforeTime = (run, entry) => {
        const first = !run.fieldEffects364;
        oldBefore(run, entry);
        if (!first || run.acts040Body) return;
        run.acts040Body = true;
        const s = F.load(run).acts040;
        if (!s) return;
        if (num(s.hunger)) setup.Survival.adjustNeed("hunger", num(s.hunger));
        if (num(s.fatigue)) setup.Survival.adjustNeed("fatigue", num(s.fatigue));
    };

    /* ---------- the crew comes home ---------- */

    const oldRelease = F.release;
    F.release = (run, entry) => {
        const r = F.load(run), firstTime = !entry.crewResolutionApplied;
        const consequences = oldRelease(run, entry);
        if (!firstTime || entry.acts040Applied) return consequences;
        entry.acts040Applied = true;
        const s = r && r.acts040;
        if (!s) return consequences;
        const extra = [];
        try { EA.applyReturn(r, s, entry, extra); }
        finally {
            consequences.push(...extra);
            entry.crewConsequences = (entry.crewConsequences || []).concat(extra);
        }
        return consequences;
    };

    EA.applyReturn = (r, s, entry, out) => {
        const crewPerson = c => c && c.profile363 && !c.profile363.fictional ? Y.entryPerson(c.profile363.sourceId) : null;
        const byCrew = id => r.crew.find(c => c.id === id) || null;
        const survivors = r.crew.slice(1).filter(c => ["fit", "injured", "safe", "waiting"].includes(c.status)).map(crewPerson).filter(alive);

        // Those who left the expedition come back later, on their own.
        for (const [id, why] of Object.entries(s.gone || {})) {
            const p = crewPerson(byCrew(Number(id)));
            if (!alive(p)) continue;
            away(p, (why === "raiders" ? 6 : 3) + roll(`${entry.id}:${p.id}`, 4101) % 3, why === "deserted" ? "desertedExpedition" : "fledExpedition");
            for (const other of survivors) changeLink(other, p, { affinity: why === "deserted" ? -6 : -12, trust: why === "deserted" ? -10 : -18 });
            note(out, why === "deserted" ? "deserted" : "fled", { name: nameOf(p), genders: { n: sex(p) } });
        }

        // What the player did about each of them, remembered.
        for (const d of s.deeds || []) {
            const rule = EA.DEEDS[d.kind], p = d.sourceId ? Y.entryPerson(d.sourceId) : null;
            if (!rule || !alive(p)) continue;
            deed(rule[0], rule[1], [p]);
            if (d.kind === "theftDenounced") {
                fine(p, 8);
                deed("expeditionTheftDenounced", "respect", survivors.filter(x => x.id !== p.id));
                note(out, "theftDenounced", { name: nameOf(p), genders: { n: sex(p) } });
            }
        }

        // A life saved by another.
        for (const saved of s.saved || []) {
            const victim = crewPerson(byCrew(saved.victimId)), savior = crewPerson(byCrew(saved.saviorId));
            if (alive(victim) && savior) {
                changeLink(victim, savior, { affinity: 20, trust: 15 });
                note(out, saved.died ? "savedDied" : "saved", { name: nameOf(savior), victim: nameOf(victim), genders: { n: sex(savior), v: sex(victim) } });
            }
        }

        // The dead: their family hears how it happened, and from whom.
        for (const c of r.crew.slice(1).filter(x => x.status === "dead")) {
            const p = crewPerson(c);
            if (!p || p.alive !== false) continue;
            const kin = setup.WorldMemory && setup.WorldMemory.kin ? setup.WorldMemory.kin(p).filter(alive) : [];
            const body = s.bodies[c.id] || "unknown";
            if (body === "carried") { deed("expeditionBodyCarried", "gratitude", kin); note(out, "bodyCarried", { name: nameOf(p), genders: { n: sex(p) } }); }
            if (body === "left" && survivors.length) deed("expeditionBodyLeft", "grudge", kin);
            if (kin.length) {
                const st = EA.state();
                st.family.push({ id: `${entry.id}:${p.id}`, deadId: p.id, name: nameOf(p), kinIds: kin.map(k => k.id), words: s.words[c.id] || "alone", body, day: day() });
                st.family = st.family.slice(-6);
            }
        }

        EA.applyPegre(r, s, entry, survivors, out);
    };

    /* ---------- the pègre's errands on a convoy ---------- */

    EA.pay = grade => ({ package: 18 + 6 * grade, tip: 28 + 8 * grade });
    const U = () => setup.UnderworldCareer && typeof setup.UnderworldCareer.ensure === "function" ? setup.UnderworldCareer : null;
    const heat = amount => { if (setup.Clandestine && setup.Clandestine.ensure) { const c = setup.Clandestine.ensure(); c.playerHeat = Math.max(0, Math.min(100, num(c.playerHeat) + amount)); } };
    const credit = (career, amount) => {
        setup.Economy.credit(amount);
        career.jobsCompleted += 1; career.crimes += 1;
    };
    EA.applyPegre = (r, s, entry, survivors, out) => {
        const p = s.pegre, Ucareer = U();
        if (!p || !Ucareer) return;
        const career = Ucareer.ensure(), grade = Math.max(0, num(career.grade));
        const contact = person(p.contactId);
        if (p.choice === "refuse") { if (alive(contact)) deed("pegreRefused", "grudge", [contact]); note(out, "pegreRefused", { contact: nameOf(contact), genders: { c: sex(contact) } }); return; }
        if (p.choice === "denounce") {
            if (alive(contact)) deed("pegreDenounced", "grudge", [contact]);
            heat(-5);
            const network = setup.Clandestine && setup.Clandestine.network ? setup.Clandestine.network("lowerBar") : null;
            if (network) network.heat = Math.min(100, num(network.heat) + 10);
            if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(2, "pegreDenounced041");
            note(out, "pegreDenounced", { contact: nameOf(contact), genders: { c: sex(contact) } });
            return;
        }
        if (p.kind === "package") {
            if (p.searched) {
                const paid = Math.min(setup.Economy.tokens(), 10);
                setup.Economy.pay(paid); heat(15); career.jobsFailed += 1;
                note(out, "packageFound", { amount: paid });
                return;
            }
            const amount = EA.pay(grade).package;
            credit(career, amount);
            note(out, "packagePaid", { amount, contact: nameOf(contact), genders: { c: sex(contact) } });
            return;
        }
        // The route was sold, and the convoy was robbed.
        EA.robbedNews(entry.id);
        if (p.betrayed) {
            if (alive(contact)) deed("pegreBetrayed", "grudge", [contact]);
            heat(5);
            note(out, "tipBetrayed", { contact: nameOf(contact), genders: { c: sex(contact) } });
            return;
        }
        const amount = EA.pay(grade).tip;
        credit(career, amount); heat(5);
        note(out, "tipPaid", { amount, contact: nameOf(contact), genders: { c: sex(contact) } });
        const suspect = p.suspectedBy ? Y.entryPerson((r.crew.find(c => c.id === p.suspectedBy) || {}).profile363?.sourceId) : null;
        if (alive(suspect)) { deed("convoyBetrayed", "grudge", [suspect]); note(out, "suspected", { name: nameOf(suspect), genders: { n: sex(suspect) } }); }
    };

    /* A robbed convoy is news, and the goods it carried go up. */
    EA.robbedNews = function (id) {
        if (setup.EconomicPressure && typeof setup.EconomicPressure.addInfluence === "function") {
            setup.EconomicPressure.addInfluence({ id: `caravanRobbed:${id}`, source: "caravanRaid", kind: "caravanRaid",
                startDay: day(), durationDays: 3, impacts: { food: 1, materials: 1 } });
        }
        if (setup.Rumours && typeof setup.Rumours.publishFact === "function") {
            setup.Rumours.publishFact({ id: `caravanRobbed:${id}`, source: "caravanRaid", topics: ["social", "crime"], valence: -1, scope: "bastion",
                reliability: "confirmed", truth: "confirmed", key: "exp040.news.robbedStreet", gazetteKey: "exp040.news.robbedGazette",
                gazetteVisibility: 1, recordPublication: false, importance: 6, durationDays: 4 });
        }
    };

    const oldConsequence = Y.consequenceText;
    Y.consequenceText = c => c && c.type === "act040" ? T(`consequence.${c.key}`, c.values || {}) : oldConsequence(c);

    /* ---------- telling the family ---------- */

    EA.dueFamily = function () {
        const s = EA.state();
        if (!s.family.length) return null;
        if (hour() < 8 || hour() >= 21) return null;
        if (Y.ensure && Y.ensure().activeRun) return null;
        s.family = s.family.filter(f => f.kinIds.some(id => alive(person(id))) && day() - num(f.day) <= 10);
        return s.family[0] || null;
    };
    EA.FAMILY_CHOICES = Object.freeze(["truth", "mercy", "share", "avoid"]);
    EA.SHARE = 10;
    EA.answerFamily = function (entry, choiceId) {
        const s = EA.state();
        s.family = s.family.filter(f => f.id !== entry.id);
        const kin = entry.kinIds.map(person).filter(alive);
        const values = { name: entry.name, kin: nameOf(kin[0]), amount: EA.SHARE, genders: { n: sex(person(entry.deadId)), k: sex(kin[0]) } };
        if (choiceId === "share" && !setup.Economy.canAfford(EA.SHARE)) choiceId = "truth";
        if (choiceId === "truth") deed("expeditionNewsTruth", "respect", kin);
        if (choiceId === "mercy") deed("expeditionNewsMercy", "gratitude", kin);
        if (choiceId === "share") { setup.Economy.pay(EA.SHARE); deed("expeditionNewsShare", "gratitude", kin); }
        if (choiceId === "avoid") deed("expeditionNewsAvoided", "grudge", kin);
        if (choiceId !== "avoid") setup.PlayerState.changeStress(4);
        const body = ["carried", "buried", "left"].includes(entry.body) ? `exp040.family.body.${entry.body}` : null;
        return { key: `exp040.family.result.${choiceId}`, values, body, tone: choiceId === "avoid" ? "bad" : "neutral" };
    };

    setup.ContextEvents.register({
        id: "expedition_family_041",
        family: "expedition_aftermath",
        difficultyTone: "bad",
        repeatPolicy: "repeatable",
        weight: 1,
        ignoreRecencyPenalties: true,
        isEligible() { return Boolean(EA.dueFamily()); },
        forceTrigger() { return Boolean(EA.dueFamily()); },
        createInstance() {
            const due = EA.dueFamily();
            return due ? { familyId: due.id, actorIds: due.kinIds.slice(0, 1) } : null;
        },
        open(instance) {
            const entry = EA.state().family.find(f => f.id === instance.familyId);
            const kin = entry ? entry.kinIds.map(person).filter(alive) : [];
            if (!entry || !kin.length) { setup.ContextEvents.finish(instance, "gone", {}); return false; }
            const values = { name: entry.name, kin: nameOf(kin[0]), amount: EA.SHARE, genders: { n: sex(person(entry.deadId)), k: sex(kin[0]) } };
            setup.ContextEvents.openScene(T("family.title", values), content => {
                setup.ContextEvents.paragraph(content, T("family.lead", values), "context-event-lead");
                setup.ContextEvents.paragraph(content, T(`family.words.${entry.words}`, values));
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                EA.FAMILY_CHOICES.forEach(choiceId => {
                    setup.ContextEvents.addButton(actions, T(`family.choice.${choiceId}`, values), () => {
                        const result = EA.answerFamily(entry, choiceId);
                        setup.ContextEvents.showResult(instance, { title: T("family.title", values),
                            text: setup.t(result.key, result.values) + (result.body ? " " + setup.t(result.body, result.values) : ""), outcome: choiceId, tone: result.tone });
                    }, { disabled: choiceId === "share" && !setup.Economy.canAfford(EA.SHARE) });
                });
                content.appendChild(actions);
            }, "expedition-family-event");
            return true;
        }
    });

    /* ---------- caravan work for the pègre, at the lower bar ---------- */

    EA.JOB_GAP = 5;
    EA.dueJob = function (context) {
        const Ucareer = U();
        if (!Ucareer) return null;
        const career = Ucareer.ensure();
        if (!["member", "leader"].includes(career.status)) return null;
        const location = num(context && context.locationId, num(setup.WorldState.locationId()));
        if (location !== num(Ucareer.LOCATION, 10)) return null;
        if (hour() < 18 && hour() >= 4) return null;
        const s = EA.state();
        if (s.lastJobDay && day() - s.lastJobDay < EA.JOB_GAP) return null;
        if (Y.ensure && Y.ensure().activeRun) return null;
        return { kind: num(career.grade) >= 1 && (s.jobs % 2 === 1) ? "raid" : "escort", grade: Math.max(0, num(career.grade)) };
    };
    EA.convoyHands = function (count) {
        const jobs = new Set([].concat(...["merchantCaravan", "supplyRun", "aidConvoy"].map(id => (Y.MANIFESTS[id] && Y.MANIFESTS[id].professions) || [])));
        const pool = (setup.NPC.ensurePopulation() || []).filter(p => alive(p) && num(p.age) >= 18 && jobs.has(p.occupation)
            && !(p.state && (p.state.expeditionAwayId || p.state.departedFromBastion || num(p.state.storyUnavailableUntilDay) > day())))
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
        const s = EA.state(), out = [];
        for (let i = 0; i < pool.length && out.length < count; i++) {
            const p = pool[(roll(`${day()}:${s.serial}`, 4111 + i) + i * 7) % pool.length];
            if (!out.includes(p)) out.push(p);
        }
        return out;
    };
    EA.skill = id => setup.CharacterCreation && setup.CharacterCreation.effectiveSkillValue ? num(setup.CharacterCreation.effectiveSkillValue(id)) : 0;
    /* One roll for the whole job, on the player's own skills. */
    EA.roll = function (skills, difficulty) {
        const score = skills.reduce((sum, id) => sum + EA.skill(id), 0) / skills.length;
        const chance = Math.max(10, Math.min(90, Math.round(50 + 5 * (score - difficulty))));
        return { chance, ok: setup.Utils.randomInt(1, 100) <= chance };
    };
    EA.ESCORT_CHOICES = Object.freeze(["watchful", "scare", "decline"]);
    EA.RAID_CHOICES = Object.freeze(["spare", "beat", "kill", "decline"]);
    EA.answerJob = function (job, choiceId) {
        const s = EA.state(), Ucareer = U(), career = Ucareer.ensure();
        s.lastJobDay = day(); s.jobs += 1; s.serial += 1;
        const values = {};
        if (choiceId === "decline") return { key: `exp040.job.${job.kind}.result.decline`, values, tone: "neutral" };
        setup.GameTime.advance(240, { reason: "caravanJob041" });
        if (job.kind === "escort") {
            s.escorts += 1;
            const res = choiceId === "scare" ? EA.roll(["intimidation", "combat"], 4) : EA.roll(["observation", "combat"], 3);
            const pay = 16 + 5 * job.grade;
            if (res.ok) { credit(career, pay); values.amount = pay; return { key: `exp040.job.escort.result.${choiceId}Good`, values, tone: "good" }; }
            const half = Math.floor(pay / 2);
            setup.Economy.credit(half); values.amount = half;
            if (setup.Survival && setup.Survival.addInjury) setup.Survival.addInjury("bruise", 18, { source: "caravanJob041" });
            return { key: `exp040.job.escort.result.${choiceId}Bad`, values, tone: "bad" };
        }
        s.raids += 1;
        const hands = EA.convoyHands(choiceId === "kill" ? 3 : 2);
        values.name = nameOf(hands[0]); values.genders = { n: sex(hands[0]) };
        const res = EA.roll(["combat", "stealth"], choiceId === "spare" ? 4 : 3);
        EA.robbedNews(`raid:${day()}:${s.serial}`);
        if (!res.ok) {
            heat(15); career.jobsFailed += 1;
            if (setup.Survival && setup.Survival.addInjury) setup.Survival.addInjury("cut", 24, { source: "caravanJob041" });
            if (hands.length) deed("caravanRobbed", "grudge", hands, { witnesses: 0 });
            return { key: "exp040.job.raid.result.failed", values, tone: "bad" };
        }
        const pay = { spare: 22, beat: 30, kill: 40 }[choiceId] + 6 * job.grade;
        credit(career, pay); values.amount = pay;
        if (choiceId === "spare") { heat(8); deed("caravanRobbed", "grudge", hands); }
        if (choiceId === "beat") {
            heat(14); deed("caravanBeaten", "grudge", hands);
            hands.forEach(p => { p.state = p.state || {}; const prior = p.state.injury; if (!prior || num(prior.severity) < 30) p.state.injury = { type: "bruise", severity: 30, remainingMinutes: 2 * 1440 }; });
        }
        if (choiceId === "kill") {
            heat(25);
            const driver = hands[0];
            if (driver && setup.NPCState && setup.NPCState.markDead) {
                setup.NPCState.markDead(driver, "caravanRaid");
                // The other hands saw it, and they remember.
                deed("caravanDriverKilled", "grudge", hands.slice(1));
            }
            if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(10, 2, "caravanDriverKilled041");
        }
        return { key: `exp040.job.raid.result.${choiceId}`, values, tone: choiceId === "kill" ? "bad" : "good", victimIds: hands.map(p => p.id) };
    };

    setup.ContextEvents.register({
        id: "underworld_caravan_job_041",
        family: "underworld",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 1,
        ignoreRecencyPenalties: true,
        isEligible(context) { return Boolean(EA.dueJob(context)); },
        forceTrigger(context) { return Boolean(EA.dueJob(context)); },
        createInstance(context) {
            const job = EA.dueJob(context);
            return job ? { jobKind: job.kind, grade: job.grade, actorIds: [] } : null;
        },
        open(instance) {
            const job = { kind: instance.jobKind, grade: num(instance.grade) };
            if (!U() || !["escort", "raid"].includes(job.kind)) { setup.ContextEvents.finish(instance, "gone", {}); return false; }
            const choices = job.kind === "escort" ? EA.ESCORT_CHOICES : EA.RAID_CHOICES;
            const values = { amount: job.kind === "escort" ? 16 + 5 * job.grade : 22 + 6 * job.grade };
            setup.ContextEvents.openScene(T(`job.${job.kind}.title`), content => {
                setup.ContextEvents.paragraph(content, T(`job.${job.kind}.lead`, values), "context-event-lead");
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                choices.forEach(choiceId => {
                    setup.ContextEvents.addButton(actions, T(`job.${job.kind}.choice.${choiceId}`, values), () => {
                        const result = EA.answerJob(job, choiceId);
                        setup.ContextEvents.showResult(instance, { title: T(`job.${job.kind}.title`), text: setup.t(result.key, result.values), outcome: choiceId, tone: result.tone });
                    }, { className: choiceId === "kill" ? "is-danger" : "" });
                });
                content.appendChild(actions);
            }, "underworld-caravan-event");
            return true;
        }
    });
})();
