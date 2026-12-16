"use strict";
/* =========================================================
   SOUPIR: THE BASTION — EXPEDITIONS THAT LIVE (v0.4.0)
   =========================================================
   Engine side, inside the field run. Loaded after the companions and before
   the official adapter (75-expedition-field.js), so the adapter's action
   wrappers checkpoint every step taken here.

   - Companions act on their own lives: a broke companion steals from the
     load, an addict craves, a member of the pègre sells the route, a
     frightened one deserts in the night, a devoted one takes a blow meant
     for a friend. Motives are read from the real resident at departure.
   - Deaths weigh: last words, and the body carried home, buried or left.
   - The road has choices: the short or the long way (convoys), a bivouac
     where food must be shared, and a night watch to assign.
   - The pègre rides along: a package to carry, or the route to sell.

   Everything here lives on the run as plain JSON (r.acts040) and is played
   only on real expeditions (r.official364); the TEST laboratory is unchanged.
   The consequences in the Bastion are applied at the return, in
   76-expedition-crew-aftermath.js. */
(() => {
    const P = setup.ExpeditionLab, N = P && P.narrative362, Y = setup.ExpeditionYard;
    if (!P || !N || P.acts040) return;
    const A = P.acts040 = {};
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
    const band = o => ["exceptional", "success"].includes(o) ? "good" : o === "partial" ? "neutral" : "bad";
    const T = (key, values) => setup.t(`exp040.${key}`, values || {});

    A.MAX_ACTS = 2;
    A.ACT_CHANCE = 0.15;

    A.state = r => {
        if (!r.acts040 || typeof r.acts040 !== "object") r.acts040 = {};
        const s = r.acts040;
        for (const k of ["log", "urgent", "queue", "deeds", "saved"]) if (!Array.isArray(s[k])) s[k] = [];
        for (const k of ["bodies", "words", "gone"]) if (!s[k] || typeof s[k] !== "object") s[k] = {};
        s.count = num(s.count); s.hunger = num(s.hunger); s.fatigue = num(s.fatigue);
        return s;
    };
    const crewById = (r, id) => r.crew.find(c => c.id === id) || null;
    const personOf = c => c && c.profile363 && !c.profile363.fictional && c.profile363.sourceId ? Y.entryPerson(c.profile363.sourceId) : null;
    const companions = r => r.crew.slice(1);
    const able = r => companions(r).filter(c => c.status === "fit");
    const pick = (r, list) => list.length ? list[Math.floor(P.rand(r) * list.length)] : null;
    const relate = (c, delta) => {
        const rel = c && c.profile363 && c.profile363.relation;
        if (!rel) return;
        for (const [k, v] of Object.entries(delta)) rel[k] = clamp(num(rel[k]) + v, -100, 100);
    };
    const pair = (r, a, b, delta) => {
        const s = r.companions363;
        if (!s || !a || !b || a.id === b.id) return;
        const key = [a.id, b.id].sort((x, y) => x - y).join(":");
        if (!(s.pairs instanceof Map)) return;
        s.pairs.set(key, num(s.pairs.get(key)) + delta);
    };
    const official = r => Boolean(r && r.official364);
    const statusMap = r => new Map(r.crew.map(c => [c.id, c.status]));
    const here = r => r.mode === "hex" && r.position ? `${r.position.q},${r.position.r}` : null;

    /* ---------- what each companion carries with them ---------- */

    A.motives = r => {
        const s = A.state(r);
        if (s.motives) return s.motives;
        const out = {};
        for (const c of companions(r)) {
            const p = personOf(c), d = c.profile363 ? c.profile363.dimensions || {} : {};
            const rel = c.profile363 ? c.profile363.relation || {} : {};
            const facts = c.profile363 && Array.isArray(c.profile363.facts) ? c.profile363.facts : [];
            if (!p) { out[c.id] = {}; continue; }
            const wallet = num(p.socialActionProfile && p.socialActionProfile.wallet, 12);
            out[c.id] = {
                debt: wallet <= 5 || facts.some(f => /debt/i.test(f)),
                addict: num(p.drugProfile && p.drugProfile.dependence) >= 40,
                underworld: ((setup.UnderworldCareer && setup.UnderworldCareer.CRIMINAL) || []).includes(p.occupation),
                grudge: num(rel.affinity) <= -20 || num(rel.trust) <= -25,
                opportunist: num(d.opportunism) >= 60,
                fearful: num(d.fearfulness) >= 58,
                devoted: num(d.loyalty) >= 62 || num(d.compassion) >= 65
            };
        }
        s.motives = out;
        return out;
    };
    const motive = (r, c) => (A.motives(r)[c.id] || {});
    A.canSteal = (r, c) => { const m = motive(r, c); return Boolean(m.debt || m.opportunist); };
    A.canDesert = (r, c) => { const m = motive(r, c); return Boolean((m.fearful && num(r.stress) >= 40) || (m.grudge && num(r.stress) >= 25)); };

    /* ---------- events ---------- */

    let serial = 0;
    const make = (r, act, actor, choices, extra) => Object.assign({
        act040: act, type: "act040", canonical: false,
        key: `act040:${act}:${num(r.narrative362 && r.narrative362.logs.length)}:${A.state(r).log.length}:${serial++}`,
        actorId: actor ? actor.id : undefined, choices
    }, extra || {});
    const choice = (id, extra) => Object.assign({ id }, extra || {});

    A.theft = (r, c) => make(r, "theft", c, [
        choice("confront", { skills: { observation: 1, intimidation: 1 }, difficulty: 2 }),
        choice("cover", { effect: "safe" }),
        choice("denounce")
    ]);
    A.craving = (r, c) => make(r, "craving", c, [
        ...(setup.Drugs && typeof setup.Drugs.inventoryDoseCount === "function" && setup.Drugs.inventoryDoseCount() > 0 ? [choice("giveDose", { needsDose: true })] : []),
        choice("talkDown", { skills: { empathy: 1, medicine: 1 }, difficulty: 3 }),
        choice("restrain", { effect: "safe" })
    ]);
    A.sellout = (r, c) => make(r, "sellout", c, [
        choice("confront", { skills: { observation: 1, intimidation: 1 }, difficulty: 3 }),
        choice("prepare", { effect: "safe" }),
        choice("ignore")
    ]);
    A.ambush = (r, traitor, prepared, pegre) => make(r, pegre ? "pegreAmbush" : "ambush", traitor, pegre ? [
        choice("surrender", { effect: "safe" }),
        choice("fakeFight", { skills: { deception: 1, composure: 1 }, difficulty: 2 }),
        choice("fightForReal", { skills: { combat: 2, composure: 1 }, difficulty: 4 })
    ] : [
        choice("fight", { skills: { combat: 2, composure: 1 }, difficulty: prepared ? 1 : 4 }),
        choice("yield", { effect: "safe" }),
        choice("flee", { skills: r.mode === "road" ? { mechanics: 1, navigation: 1 } : { survival: 1, agility: 1 }, difficulty: prepared ? 1 : 3 })
    ], { prepared: Boolean(prepared) });
    A.desertion = (r, c) => make(r, "desertion", c, [
        choice("track", { skills: { survival: 1, observation: 1 }, difficulty: 3 }),
        choice("letGo", { effect: "safe" })
    ]);
    A.lastWords = (r, c) => make(r, "lastWords", c, [
        choice("carry"), choice("bury", { effect: "safe" }), choice("leave")
    ], { words: A.wordsFor(c) });
    A.sacrifice = (r, savior, victim, died) => make(r, "sacrifice", savior, [choice("continue", { effect: "safe" })],
        { victimId: victim.id, died: Boolean(died) });
    A.route = r => make(r, "route", null, [choice("usual", { effect: "safe" }), choice("short"), choice("long")]);
    A.bivouac = r => make(r, "bivouac", null, [choice("share", { effect: "safe" }), choice("selfFirst"), choice("giveYours")]);
    A.watch = r => {
        const crew = able(r).slice().sort((a, b) => num(b.profile363 && b.profile363.dimensions && b.profile363.dimensions.loyalty)
            - num(a.profile363 && a.profile363.dimensions && a.profile363.dimensions.loyalty));
        const named = crew.slice(0, 1);
        const other = pick(r, crew.slice(1));
        if (other) named.push(other);
        return make(r, "watch", null, [choice("self", { effect: "safe" }),
            ...named.map(c => choice(`crew:${c.id}`, { crewId: c.id })), choice("nobody")]);
    };
    A.pegre = (r, kind, contact) => make(r, kind === "tip" ? "pegreTip" : "pegrePackage", null, kind === "tip"
        ? [choice("give"), choice("refuse", { effect: "safe" })]
        : [choice("carry"), choice("refuse", { effect: "safe" }), choice("denounce")], { contactId: contact ? contact.id : null });

    A.wordsFor = c => {
        const p = c.profile363 || {}, family = Array.isArray(p.family) ? p.family : [], facts = Array.isArray(p.facts) ? p.facts : [];
        if (family.includes("parent")) return "child";
        if (family.includes("spouse") || family.includes("partner")) return "partner";
        if (facts.includes("bereaved")) return "bereaved";
        if (facts.some(f => /debt/i.test(f))) return "debt";
        if (family.length) return "family";
        return "alone";
    };

    /* ---------- who is told what ---------- */

    const nameOf = (r, id) => { const c = crewById(r, id); return c ? c.name : ""; };
    const contactName = id => {
        const p = id && setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
        return p ? [p.firstName, p.lastName].filter(Boolean).join(" ") : "";
    };
    const sexOfCrew = (r, id) => { const p = personOf(crewById(r, id)); return p && p.sex ? p.sex : "male"; };
    const sexOfContact = id => { const p = id && setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null; return p && p.sex ? p.sex : "male"; };
    A.values = (r, e) => ({
        name: nameOf(r, e.actorId), victim: nameOf(r, e.victimId), contact: contactName(e.contactId),
        genders: { n: sexOfCrew(r, e.actorId), v: sexOfCrew(r, e.victimId), c: sexOfContact(e.contactId) }
    });
    A.title = (r, e) => T(`${e.act040}.title`, A.values(r, e));
    A.text = (r, e) => {
        const v = A.values(r, e);
        if (e.act040 === "lastWords") return T("lastWords.lead", v) + " " + T(`lastWords.words.${e.words || "alone"}`, v);
        if (e.act040 === "sacrifice") return T(e.died ? "sacrifice.died" : "sacrifice.lead", v);
        if (e.act040 === "ambush") return T(e.prepared ? "ambush.prepared" : "ambush.lead", v);
        if (e.act040 === "route" || e.act040 === "watch" || e.act040 === "bivouac") return T(`${e.act040}.lead${r.mode === "road" ? "Road" : "Hex"}`, v);
        return T(`${e.act040}.lead`, v);
    };
    A.choiceText = (r, e, c) => {
        if (c.crewId !== undefined) return T("watch.choice.crew", { name: nameOf(r, c.crewId), genders: { n: sexOfCrew(r, c.crewId) } });
        const skills = Object.keys(c.skills || {}).slice(0, 3).map(id => setup.t(`skill.${id}.name`, {}, id)).join(", ");
        const text = T(`${e.act040}.choice.${c.id}`, A.values(r, e));
        return skills ? `${text} (${skills})` : text;
    };

    /* ---------- losses ---------- */

    A.loseGoods = (r, roadAmount, hexAmount) => {
        if (r.mode === "road") {
            if (r.delivered || r.phase !== "outbound" || r.missionId === "burnerTribute") return 0;
            const before = num(r.cargo);
            r.cargo = clamp(before - roadAmount, 0, 100);
            return before - r.cargo;
        }
        let lost = 0;
        for (let i = 0; i < hexAmount && num(r.loot) > 0; i++) {
            const kinds = Object.entries(r.lootByKind || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
            if (!kinds.length) break;
            r.lootByKind[kinds[0][0]] -= 1; r.loot -= 1; lost++;
            if (r.missionId !== "scoutRecon") r.objectiveLoot = Math.max(0, num(r.objectiveLoot) - 1);
        }
        return lost;
    };
    const hurt = r => P.harm(r);
    const stress = (r, n) => { r.stress = clamp(num(r.stress) + n, 0, 100); };
    const deed = (r, kind, c, choiceId, outcome, extra) => {
        const s = A.state(r);
        s.deeds.push(Object.assign({ kind, crewId: c ? c.id : null, sourceId: c && c.profile363 ? c.profile363.sourceId : null, choice: choiceId, outcome: outcome || null }, extra || {}));
    };
    const goneAway = (r, c, why) => {
        if (!c) return;
        c.status = "gone"; c.at = null; A.state(r).gone[c.id] = why;
    };

    /* ---------- resolving one of these scenes ---------- */

    A.apply = (r, e, c, res) => {
        const s = A.state(r), actor = crewById(r, e.actorId), b = band(res.outcome), v = A.values(r, e);
        const say = key => T(`${e.act040}.result.${key}`, v);
        switch (e.act040) {
        case "theft": {
            if (c.id === "cover") { A.loseGoods(r, 6, 1); relate(actor, { affinity: 4, trust: 2 }); deed(r, "theftCovered", actor, c.id); return say("cover"); }
            if (c.id === "denounce") { relate(actor, { affinity: -10, trust: -8 }); for (const x of able(r)) if (x !== actor) relate(x, { respect: 2 }); deed(r, "theftDenounced", actor, c.id); return say("denounce"); }
            if (b === "bad") { A.loseGoods(r, 6, 1); relate(actor, { affinity: -6, trust: -4 }); stress(r, 3); deed(r, "theftDenied", actor, c.id, res.outcome); return say("confrontBad"); }
            relate(actor, { affinity: -2, respect: 3 }); deed(r, "theftConfronted", actor, c.id, res.outcome); return say("confrontGood");
        }
        case "craving": {
            if (c.id === "giveDose") {
                if (setup.Drugs && typeof setup.Drugs.takeInventoryDose === "function") setup.Drugs.takeInventoryDose(0);
                relate(actor, { affinity: 6, trust: 4 }); deed(r, "doseGiven", actor, c.id); return say("giveDose");
            }
            if (c.id === "restrain") { r.hours += 0.5; stress(r, 2); relate(actor, { affinity: -5 }); deed(r, "cravingRestrained", actor, c.id); return say("restrain"); }
            if (b === "bad") {
                stress(r, 6); r.hours += 1;
                if (actor && actor.status === "fit" && P.rand(r) < 0.5) { actor.status = "injured"; actor.at = here(r); actor.injury364 = { type: "bruise", severity: 20 }; return say("talkHurt"); }
                return say("talkBad");
            }
            relate(actor, { respect: 4, trust: 3 }); deed(r, "cravingCalmed", actor, c.id, res.outcome); return say("talkGood");
        }
        case "sellout": {
            if (c.id === "confront" && b !== "bad") {
                goneAway(r, actor, "fled");
                for (const x of able(r)) pair(r, x, actor, -8);
                deed(r, "selloutExposed", actor, c.id, res.outcome); return say("confrontGood");
            }
            const prepared = c.id === "prepare";
            s.urgent.push(A.ambush(r, actor, prepared, false));
            stress(r, c.id === "confront" ? 4 : 1);
            if (c.id === "confront") deed(r, "selloutDenied", actor, c.id, res.outcome);
            return say(c.id === "confront" ? "confrontBad" : c.id);
        }
        case "ambush": {
            const traitor = actor && actor.status !== "gone" && actor.status !== "dead" ? actor : null;
            let key;
            if (c.id === "yield") { A.loseGoods(r, 18, 2); key = "yield"; }
            else if (b === "good") { stress(r, -2); if (c.id === "flee") r.hours += 0.5; key = `${c.id}Good`; }
            else if (b === "neutral") { A.loseGoods(r, 10, 1); key = `${c.id}Neutral`; }
            else { A.loseGoods(r, 18, 2); hurt(r); key = `${c.id}Bad`; }
            let text = say(key);
            if (traitor && (c.id === "yield" || b !== "good")) {
                goneAway(r, traitor, "raiders");
                for (const x of able(r)) pair(r, x, traitor, -10);
                text += " " + say("traitorLeaves");
            }
            return text;
        }
        case "pegreAmbush": {
            const p = s.pegre || (s.pegre = {});
            p.ambushChoice = c.id;
            if (c.id === "surrender") {
                A.loseGoods(r, 35, 2);
                const watcher = able(r).sort((a, b2) => num(b2.profile363 && b2.profile363.dimensions && b2.profile363.dimensions.vindictiveness) - num(a.profile363 && a.profile363.dimensions && a.profile363.dimensions.vindictiveness))[0];
                if (watcher && P.rand(r) < 0.4) { p.suspectedBy = watcher.id; relate(watcher, { trust: -10, affinity: -6 }); return say("surrender") + " " + say("suspected"); }
                return say("surrender");
            }
            if (c.id === "fakeFight") {
                A.loseGoods(r, 25, 2); stress(r, 6);
                if (b === "bad") hurt(r);
                return say(b === "bad" ? "fakeBad" : "fakeGood");
            }
            p.betrayed = true;
            if (b === "bad") { A.loseGoods(r, 20, 2); hurt(r); return say("realBad"); }
            for (const x of able(r)) relate(x, { respect: 4 });
            return say("realGood");
        }
        case "desertion": {
            if (c.id === "letGo") { goneAway(r, actor, "deserted"); stress(r, 3); deed(r, "desertLetGo", actor, c.id); return say("letGo"); }
            r.hours += b === "bad" ? 2 : 1.5;
            if (b === "bad") { goneAway(r, actor, "deserted"); deed(r, "desertLost", actor, c.id, res.outcome); return say("trackBad"); }
            if (actor) actor.status = "fit";
            relate(actor, { affinity: -4 }); deed(r, "desertTracked", actor, c.id, res.outcome); return say("trackGood");
        }
        case "lastWords": {
            s.bodies[e.actorId] = { carry: "carried", bury: "buried", leave: "left" }[c.id]; s.words[e.actorId] = e.words;
            if (c.id === "carry") { r.hours += r.mode === "road" ? 0.5 : 1; stress(r, 3); A.loseGoods(r, 4, 1); for (const x of able(r)) relate(x, { respect: 3 }); }
            else if (c.id === "bury") { r.hours += 0.75; stress(r, 1); }
            else { stress(r, 4); for (const x of able(r)) relate(x, { affinity: -2 }); }
            return say(c.id);
        }
        case "sacrifice": return T("sacrifice.result.continue", v);
        case "route": {
            s.route = c.id;
            if (c.id === "short") r.hours = Math.max(0, r.hours - 1.5);
            if (c.id === "long") r.hours += 2;
            return say(c.id);
        }
        case "bivouac": {
            s.bivouac = c.id;
            const crew = able(r);
            if (c.id === "share") { s.hunger += 10; for (const x of crew) relate(x, { affinity: 2, respect: 1 }); }
            if (c.id === "selfFirst") { s.hunger -= 10; stress(r, -2); for (const x of crew) relate(x, { affinity: -4, trust: -3 }); }
            if (c.id === "giveYours") { s.hunger += 20; for (const x of crew) relate(x, { affinity: 3, respect: 5 }); }
            s.urgent.push(A.watch(r));
            return say(c.id);
        }
        case "watch": {
            if (c.id === "self") { s.watch = "self"; s.fatigue += 15; return say("self"); }
            if (c.crewId !== undefined) {
                const guard = crewById(r, c.crewId);
                s.watch = c.crewId;
                if (guard && guard.status === "fit" && s.count < A.MAX_ACTS && P.rand(r) < 0.7) {
                    if (A.canSteal(r, guard)) { s.count++; s.urgent.push(A.theft(r, guard)); return T("watch.result.crewQuiet", { name: guard.name, genders: { n: sexOfCrew(r, guard.id) } }); }
                    if (A.canDesert(r, guard)) { s.count++; s.urgent.push(A.desertion(r, guard)); return T("watch.result.crewQuiet", { name: guard.name, genders: { n: sexOfCrew(r, guard.id) } }); }
                }
                stress(r, -2);
                return T("watch.result.crewQuiet", { name: guard ? guard.name : "", genders: { n: guard ? sexOfCrew(r, guard.id) : "male" } });
            }
            s.watch = "nobody";
            if (P.rand(r) < 0.4) { A.loseGoods(r, 8, 1); stress(r, 3); return say("prowlers"); }
            stress(r, -3); return say("nobody");
        }
        case "pegrePackage": {
            const p = s.pegre = { kind: "package", contactId: e.contactId, choice: c.id };
            if (c.id === "denounce") for (const x of able(r)) relate(x, { respect: 3 });
            void p; return say(c.id);
        }
        case "pegreTip": {
            s.pegre = { kind: "tip", contactId: e.contactId, choice: c.id };
            if (c.id === "give") s.urgent.push(A.ambush(r, null, false, true));
            return say(c.id);
        }
        default: return "";
        }
    };

    /* What to resolve next: urgent first (a death, the night), then the
       narrative's own queue, then the scenes waiting their turn. */
    A.advance = r => {
        if (r.pending || r.ended) return;
        const s = A.state(r);
        if (s.urgent.length) { r.pending = s.urgent.shift(); return; }
        if (r.narrative362 && r.narrative362.queue.length) { r.pending = r.narrative362.queue.shift(); return; }
        if (s.queue.length) r.pending = s.queue.shift();
    };

    A.endCheck = r => {
        if (r.ended) return;
        const left = companions(r).filter(c => c.status !== "dead" && c.status !== "gone");
        if (!left.length && companions(r).length) {
            r.ended = true;
            r.outcome = companions(r).every(c => c.status === "dead") ? "disaster" : "failed";
            r.notes.unshift(P.t("incapacitated"));
        }
    };

    A.resolve = (r, e, id) => {
        if (r.ended) return false;
        const c = e.choices.find(x => x.id === id);
        if (!c) return false;
        if (c.needsDose && !(setup.Drugs && setup.Drugs.inventoryDoseCount && setup.Drugs.inventoryDoseCount() > 0)) return false;
        const before = statusMap(r);
        const res = c.skills ? N.roll(r, e, c) : { outcome: "success" };
        r.pending = null;
        r.hours += 0.25;
        const message = A.apply(r, e, c, res) || "";
        const s = A.state(r);
        s.log.push({ act: e.act040, choice: id, outcome: c.skills ? res.outcome : null, actorId: e.actorId !== undefined ? e.actorId : null, victimId: e.victimId !== undefined ? e.victimId : null });
        r.notes.unshift(message);
        A.noticeDeaths(r, before);
        A.endCheck(r);
        A.advance(r);
        P.render();
        return true;
    };

    /* ---------- reacting to what just happened ---------- */

    A.noticeDeaths = (r, before) => {
        const s = A.state(r);
        for (const c of companions(r)) {
            if (before.get(c.id) !== "dead" && c.status === "dead" && !s.bodies[c.id] && !s.urgent.some(e => e.act040 === "lastWords" && e.actorId === c.id))
                s.urgent.push(A.lastWords(r, c));
        }
    };

    A.contact = r => {
        const crewIds = new Set(companions(r).map(c => c.profile363 && c.profile363.sourceId).filter(Boolean));
        const criminal = (setup.UnderworldCareer && setup.UnderworldCareer.CRIMINAL) || [];
        const pool = (setup.NPC.ensurePopulation() || []).filter(p => p && p.alive !== false && num(p.age) >= 18 && criminal.includes(p.occupation)
            && !crewIds.has(p.id) && !(p.state && (p.state.expeditionAwayId || p.state.departedFromBastion)))
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
        return pick(r, pool) || (setup.UnderworldCareer && setup.UnderworldCareer.peekBoss ? setup.UnderworldCareer.peekBoss() : null);
    };
    A.pegreMember = () => {
        const U = setup.UnderworldCareer;
        if (!U || typeof U.ensure !== "function") return null;
        const s = U.ensure();
        return ["member", "leader"].includes(s.status) ? s : null;
    };

    A.after = (r, before) => {
        if (!official(r) || r.ended) return;
        const s = A.state(r), n = r.narrative362, logs = n ? n.logs.length : 0;
        A.noticeDeaths(r, before);
        // The first leg of a convoy: the pègre's errand, then the way to take.
        if (r.mode === "road" && !s.opened && logs >= 1) {
            s.opened = true;
            const member = A.pegreMember();
            if (member && r.missionId !== "burnerTribute" && P.rand(r) < 0.75) {
                const contact = A.contact(r);
                if (contact) s.queue.push(A.pegre(r, member.grade >= 1 && P.rand(r) < 0.5 ? "tip" : "package", contact));
            }
            s.queue.push(A.route(r));
        }
        // A stop for the night on the longer trips.
        const long = num(r.estimatedHours364, 0) >= 10;
        if (long && !s.camped && (r.mode === "road" ? r.phase === "return" : (r.visited || []).length >= 4 && logs >= 2)) {
            s.camped = true;
            s.queue.push(A.bivouac(r));
        }
        // A package is looked for on the way back.
        if (r.mode === "road" && s.pegre && s.pegre.kind === "package" && s.pegre.choice === "carry" && r.phase === "return" && s.pegre.searched === undefined) {
            const risk = s.route === "short" ? 0.15 : s.route === "long" ? 0.3 : 0.25;
            s.pegre.searched = P.rand(r) < risk;
            if (s.pegre.searched) { stress(r, 6); r.notes.unshift(T("pegrePackage.result.found")); for (const x of able(r)) relate(x, { trust: -5 }); }
        }
        // A companion acts on their own life.
        if (s.count < A.MAX_ACTS && logs >= 2 && P.rand(r) < A.ACT_CHANCE + (num(r.stress) >= 50 ? 0.1 : 0) + (s.route === "short" ? 0.05 : 0)) {
            const options = [];
            for (const c of able(r)) {
                const m = motive(r, c);
                if (m.addict) options.push(["craving", c]);
                if (m.underworld && !s.pegre && !s.sold) options.push(["sellout", c]);
                if (A.canSteal(r, c)) options.push(["theft", c]);
                if (A.canDesert(r, c)) options.push(["desertion", c]);
            }
            const chosen = pick(r, options);
            if (chosen) {
                s.count++;
                if (chosen[0] === "sellout") s.sold = true;
                s.queue.push(A[chosen[0]](r, chosen[1]));
            }
        }
        A.advance(r);
    };

    /* A devoted companion may take the blow meant for a friend. */
    A.savior = (r, victim) => {
        const vp = victim.profile363 || {};
        const ties = new Set((vp.links || []).filter(l => (l.roles || []).some(x => ["friend", "closeFriend", "partner", "spouse", "sibling", "parent", "child"].includes(x))).map(l => String(l.targetId)));
        const options = able(r).filter(c => c !== victim && motive(r, c).devoted
            && (ties.has(String(c.profile363 && c.profile363.sourceId)) || num(c.profile363 && c.profile363.relation && c.profile363.relation.affinity) >= 30));
        return pick(r, options);
    };

    /* ---------- wiring into the field engine ---------- */

    const oldHarm = P.harm;
    P.harm = (r, injuryType) => {
        if (!official(r)) return oldHarm(r, injuryType);
        const before = statusMap(r);
        const result = oldHarm(r, injuryType);
        const died = companions(r).find(c => before.get(c.id) !== "dead" && c.status === "dead");
        if (!died) return result;
        const savior = A.savior(r, died);
        if (!savior || P.rand(r) >= 0.6) return result;
        const lethal = P.rand(r) < 0.25;
        died.status = "injured"; died.at = here(r);
        savior.status = lethal ? "dead" : "injured"; savior.at = lethal ? null : here(r);
        const s = A.state(r);
        s.saved.push({ saviorId: savior.id, victimId: died.id, died: lethal });
        s.urgent.unshift(A.sacrifice(r, savior, died, lethal));
        return lethal ? P.t("death") : P.t("hurt");
    };

    const oldResolve = P.resolve;
    P.resolve = id => {
        const r = P.active;
        if (!r) return oldResolve(id);
        const e = r.pending;
        if (e && e.act040) return A.resolve(r, e, id);
        const before = statusMap(r);
        const ok = oldResolve(id);
        if (ok) { A.after(r, before); if (r.pending && r.pending.act040) P.render(); }
        return ok;
    };

    // A harder or easier way out for the short or the long road.
    const oldRoll = N.roll;
    N.roll = (r, e, c) => {
        const s = r && r.acts040;
        if (!s || !s.route || r.mode !== "road" || r.phase !== "outbound" || !c || c.fixedOutcome || e.act040) return oldRoll(r, e, c);
        return oldRoll(r, e, Object.assign({}, c, { difficulty: num(c.difficulty) + (s.route === "short" ? 3 : s.route === "long" ? -2 : 0) }));
    };

    const oldNarrative = P.renderNarrative;
    P.renderNarrative = (right, r) => {
        const e = r && r.pending;
        if (!e || !e.act040 || r.ended) return oldNarrative(right, r);
        const section = P.el("div", "expedition-test-narrative expedition-act-040");
        section.append(P.el("span", "expedition-test-mode", T("mode")), P.el("h3", "", A.title(r, e)), P.el("p", "", A.text(r, e)));
        const choices = P.el("div", "expedition-test-choices");
        for (const c of e.choices) {
            const disabled = Boolean(c.needsDose && !(setup.Drugs && setup.Drugs.inventoryDoseCount && setup.Drugs.inventoryDoseCount() > 0));
            const button = P.button(A.choiceText(r, e, c), () => {
                if (P.active !== r || r.pending !== e || button.disabled) return;
                button.disabled = true; P.resolve(c.id);
            }, "central-action expedition-test-choice", disabled);
            choices.append(button);
        }
        section.append(choices);
        right.append(section);
    };

    const oldReport = P.appendReport360;
    P.appendReport360 = (section, r) => {
        oldReport(section, r);
        const s = r && r.acts040;
        if (!s || !s.log.length) return;
        section.append(P.el("h4", "", T("report.title")));
        for (const l of s.log) section.append(P.el("p", "", A.logText(r, l)));
    };
    A.logText = (r, l) => {
        const crewChoice = String(l.choice || "").startsWith("crew:") ? Number(String(l.choice).slice(5)) : null;
        const choiceText = crewChoice !== null ? T("watch.choice.crew", { name: nameOf(r, crewChoice) })
            : T(`${l.act}.choice.${l.choice}`, { name: nameOf(r, l.actorId), contact: "", genders: { n: sexOfCrew(r, l.actorId) } });
        return T(`log.${l.act}`, { name: nameOf(r, l.actorId), victim: nameOf(r, l.victimId), choice: choiceText, genders: { n: sexOfCrew(r, l.actorId), v: sexOfCrew(r, l.victimId) } });
    };

    // A companion who left the expedition.
    const oldT = P.t;
    P.t = (key, params) => key === "gone" ? T("status.gone") : oldT(key, params);
})();
