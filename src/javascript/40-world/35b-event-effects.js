"use strict";

/* v0.4.0: what a choice changed, shown under every event result.
 *
 * When a contextual event opens, a small picture of the player's situation is
 * taken (tokens, condition, injuries, illness, bag, reputations, relations,
 * medical debt, clock). When its result is shown, the picture is taken again
 * and the differences become one compact line ("−4 tokens · Daro: trust ↑").
 * Nothing is rewritten in the events themselves: any event that goes through
 * ContextEvents.showResult gets the line. Events may add their own lines for
 * changes that are not numbers (a secret learned, a door closed) through
 * `effects: [text, ...]`.
 *
 * The picture is kept in memory only. After a reload in the middle of an
 * event the line is simply left out rather than guessed. */
setup.EventEffects = setup.EventEffects || {};
(function (FX) {
    const STATS = ["health", "hunger", "thirst", "fatigue", "stress"];
    /* Needs are gauges where 100 is critical: a rise is bad news. */
    const WORSE_WHEN_UP = new Set(["hunger", "thirst", "fatigue", "stress"]);
    const RELATIONS = ["trust", "affinity", "respect", "fear", "resentment", "romance"];
    /* Relation keys where a rise is bad news for the player. */
    const RELATION_BAD = new Set(["fear", "resentment"]);
    const STAT_MIN = 3, RELATION_MIN = 2, MAX_PEOPLE = 4, MAX_ITEMS = 4;

    FX._snap = null;
    FX._deeds = [];

    const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
    const t = (key, values) => setup.t(`fx040.${key}`, values || {});
    const population = () => {
        try { return setup.NPCState && setup.NPCState.population ? setup.NPCState.population() : []; }
        catch (error) { return []; }
    };
    const nameOf = person => {
        if (!person) return "?";
        if (setup.World && typeof setup.World.encounterName === "function") return setup.World.encounterName(person);
        return setup.NPC && typeof setup.NPC.displayName === "function" ? setup.NPC.displayName(person) : String(person.id);
    };
    const signed = value => (value > 0 ? "+" : "−") + Math.abs(value);

    FX.picture = function () {
        const stat = id => num(setup.PlayerState.stat(id));
        const bag = {};
        (setup.PlayerState.inventory() || []).forEach(entry => {
            const id = typeof entry === "string" ? entry : entry && entry.id;
            if (id) bag[id] = (bag[id] || 0) + 1;
        });
        const relations = {};
        population().forEach(person => {
            const r = person && person.playerRelation;
            if (!r) return;
            relations[person.id] = RELATIONS.map(key => num(r[key]));
        });
        const survival = setup.PlayerState.get("survivalState", {}) || {};
        const illness = setup.Survival && typeof setup.Survival.currentIllness === "function"
            ? setup.Survival.currentIllness() : null;
        let districts = {};
        try { districts = Object.assign({}, setup.Reputation.district.ensure()); } catch (error) { districts = {}; }
        return {
            tokens: num(setup.Economy.tokens()),
            stats: Object.fromEntries(STATS.map(id => [id, stat(id)])),
            injuries: (setup.PlayerState.injuries() || []).filter(i => i && num(i.severity) > 0).length,
            illness: illness ? String(illness.type || "ill") : null,
            bag,
            bastion: num(setup.Reputation.bastion.get()),
            districts,
            relations,
            debt: num(survival.medicalDebt && survival.medicalDebt.amount),
            networks: (() => {
                /* Read only: a picture must never create game state. */
                const clandestine = setup.WorldState.section("clandestineState");
                const all = clandestine && clandestine.networks ? clandestine.networks : {};
                return Object.keys(all).filter(id => all[id] && all[id].discovered);
            })(),
            minute: num(setup.WorldState.absoluteMinute())
        };
    };

    /* Called when an event becomes active. */
    FX.capture = function (instance) {
        try {
            FX._snap = { instanceId: instance && instance.instanceId, before: FX.picture() };
            FX._deeds = [];
        } catch (error) { FX._snap = null; }
    };

    /* Called by WorldMemory.deed: who will remember what the player did. */
    FX.noteDeed = function (people, onlookers) {
        if (!FX._snap) return;
        FX._deeds.push({ people: (people || []).slice(), onlookers: (onlookers || []).length });
    };

    FX.lines = function (before, after, deeds) {
        const out = [];
        const add = (text, tone) => out.push({ text, tone: tone || "neutral" });
        const tokens = after.tokens - before.tokens;
        if (tokens) add(t(Math.abs(tokens) === 1 ? "tokens.one" : "tokens.many", { amount: signed(tokens) }), tokens > 0 ? "good" : "bad");
        const debt = after.debt - before.debt;
        if (debt) add(t("debt", { amount: signed(debt) }), debt > 0 ? "bad" : "good");
        STATS.forEach(id => {
            const delta = Math.round(after.stats[id] - before.stats[id]);
            if (Math.abs(delta) < STAT_MIN) return;
            const worse = WORSE_WHEN_UP.has(id) ? delta > 0 : delta < 0;
            add(t(`stat.${id}`, { amount: signed(delta) }), worse ? "bad" : "good");
        });
        if (after.injuries > before.injuries) add(t("injury"), "bad");
        if (!before.illness && after.illness) add(t("illness"), "bad");
        if (before.illness && !after.illness) add(t("healed"), "good");
        const items = [];
        new Set(Object.keys(before.bag).concat(Object.keys(after.bag))).forEach(id => {
            const delta = (after.bag[id] || 0) - (before.bag[id] || 0);
            if (delta) items.push({ id, delta });
        });
        items.slice(0, MAX_ITEMS).forEach(({ id, delta }) => {
            const name = setup.Items && typeof setup.Items.name === "function" ? setup.Items.name(id) : id;
            add(t("item", { amount: signed(delta), item: name }), delta > 0 ? "good" : "bad");
        });
        (after.networks || []).filter(id => !(before.networks || []).includes(id)).forEach(id => {
            const definition = setup.Clandestine && setup.Clandestine.NETWORK_DEFINITIONS && setup.Clandestine.NETWORK_DEFINITIONS[id];
            add(t("network", { network: definition ? setup.t(definition.labelKey) : id }), "neutral");
        });
        const bastion = Math.round(after.bastion - before.bastion);
        if (bastion) add(t("bastion", { amount: signed(bastion) }), bastion > 0 ? "good" : "bad");
        Object.keys(after.districts || {}).forEach(id => {
            const delta = Math.round(num(after.districts[id]) - num((before.districts || {})[id]));
            if (!delta) return;
            const district = setup.World && typeof setup.World.locationName === "function" ? setup.World.locationName(Number(id)) : String(id);
            add(t("district", { amount: signed(delta), district }), delta > 0 ? "good" : "bad");
        });
        const people = [];
        Object.keys(after.relations).forEach(id => {
            const now = after.relations[id], then = before.relations[id] || RELATIONS.map(() => 0);
            const parts = [];
            let score = 0;
            RELATIONS.forEach((key, index) => {
                const delta = now[index] - then[index];
                if (Math.abs(delta) < RELATION_MIN) return;
                parts.push(t(`rel.${key}`) + (delta > 0 ? " ↑" : " ↓"));
                score += Math.abs(delta) * (RELATION_BAD.has(key) === (delta > 0) ? -1 : 1);
            });
            if (parts.length) people.push({ id, parts, weight: parts.length, score });
        });
        people.sort((a, b) => b.weight - a.weight).slice(0, MAX_PEOPLE).forEach(entry => {
            const person = setup.NPC && setup.NPC.personById ? setup.NPC.personById(entry.id) : null;
            add(t("relation", { name: nameOf(person), changes: entry.parts.join(", ") }),
                entry.score > 0 ? "good" : entry.score < 0 ? "bad" : "neutral");
        });
        const rememberers = [];
        let onlookers = 0;
        (deeds || []).forEach(deed => {
            (deed.people || []).forEach(p => {
                const person = typeof p === "object" ? p : (setup.NPC.personById ? setup.NPC.personById(p) : null);
                if (person && !rememberers.some(x => x.id === person.id)) rememberers.push(person);
            });
            onlookers += num(deed.onlookers);
        });
        if (rememberers.length) add(t(rememberers.length === 1 ? "remember.one" : "remember.many",
            { names: rememberers.slice(0, 3).map(nameOf).join(", ") }), "neutral");
        if (onlookers) add(t("witnesses"), "neutral");
        const minutes = after.minute - before.minute;
        if (minutes >= 30) {
            const h = Math.floor(minutes / 60), m = minutes % 60;
            add(t("time", { time: h ? (m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`) : `${m} min` }), "neutral");
        }
        return out;
    };

    /* The lines for the event being closed, plus any the event added itself. */
    FX.forResult = function (instance, extra) {
        const lines = [];
        const snap = FX._snap;
        if (snap && (!snap.instanceId || !instance || snap.instanceId === instance.instanceId)) {
            try { lines.push(...FX.lines(snap.before, FX.picture(), FX._deeds)); } catch (error) { /* keep the result readable */ }
        }
        (extra || []).filter(Boolean).forEach(text => lines.push({ text: String(text), tone: "neutral" }));
        FX._snap = null; FX._deeds = [];
        return lines;
    };

    FX.render = function (container, lines) {
        if (!container || !lines || !lines.length || typeof document === "undefined") return null;
        const box = document.createElement("p");
        box.className = "context-event-effects";
        lines.forEach((line, index) => {
            if (index) box.appendChild(document.createTextNode(" · "));
            const span = document.createElement("span");
            span.className = `context-event-effect is-${line.tone}`;
            span.textContent = line.text;
            box.appendChild(span);
        });
        container.appendChild(box);
        return box;
    };
})(setup.EventEffects);
