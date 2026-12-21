"use strict";

/* =========================================================
   SOUPIR: THE BASTION — THE WORLD REMEMBERS (v0.4.0)
   =========================================================
   One entry point for the player's deeds in the systems added after the
   shared memory machinery: city crises, drugs and street work. It writes
   nothing of its own. A deed becomes one EventLedger record carrying social
   signals, and the existing subscribers do the rest:
   - SocialAftermath: each person concerned keeps an NPCMemory entry and, a
     few days later, opens a conversation about it (gratitude, grudge,
     leverage or respect);
   - SocialRipples: witnesses tell their close ones (never leverage);
   - NPCBehaviour and the initiative engine already read NPCMemory scores.
   People concerned always know. A public deed is also seen by up to
   `witnesses` adults present at the place; a private one (a room, a night
   theft) is not. Children never witness here. */
setup.WorldMemory = setup.WorldMemory || {};
(function (WM) {
    WM.VERSION = 1;
    WM.KINDS = Object.freeze(["gratitude", "grudge", "leverage", "respect"]);

    const personOf = value => {
        if (!value) return null;
        if (typeof value === "object") return value;
        return setup.NPC && setup.NPC.personById ? setup.NPC.personById(value) : null;
    };
    const adult = person => Boolean(person && person.alive !== false && Number(person.age) >= 18
        && !(person.state && (person.state.departedFromBastion || person.state.investigationMissing)));

    WM.state = function () {
        const s = setup.WorldState.section("worldMemory040", { version: 1, serial: 0, tally: {} });
        s.serial = Math.max(0, Math.floor(Number(s.serial) || 0));
        s.tally = s.tally && typeof s.tally === "object" ? s.tally : {};
        return s;
    };

    /* Adults present here who could have seen it, the people concerned excepted. */
    WM.onlookers = function (count, exclude, locationId) {
        if (!(count > 0) || !setup.NPC || typeof setup.NPC.presentAt !== "function") return [];
        const skip = new Set((exclude || []).map(String));
        const here = Number(locationId) || Number(setup.WorldState.locationId()) || 0;
        let present = [];
        try { present = setup.NPC.presentAt(here, { includePrivate: false }) || []; } catch (error) { present = []; }
        return present.filter(p => adult(p) && !skip.has(String(p.id)))
            .sort((a, b) => String(a.id).localeCompare(String(b.id)))
            .slice(0, Math.max(0, Math.floor(count)));
    };

    /* spec: { scene, kind, people: [person|id], witnesses: n, witnessKind,
     *         locationId, cruel: bool, kind tally key } */
    WM.deed = function (spec) {
        const settings = spec || {};
        const kind = WM.KINDS.includes(settings.kind) ? settings.kind : null;
        const scene = String(settings.scene || "other");
        if (!setup.EventLedger || !kind) return null;
        const people = (settings.people || []).map(personOf).filter(adult);
        const unique = [];
        people.forEach(p => { if (!unique.some(q => q.id === p.id)) unique.push(p); });
        const witnessKind = WM.KINDS.includes(settings.witnessKind) ? settings.witnessKind
            : settings.witnessKind === null ? null : kind;
        const onlookers = witnessKind ? WM.onlookers(Number(settings.witnesses) || 0,
            unique.map(p => p.id), settings.locationId) : [];
        const s = WM.state();
        s.serial += 1;
        s.tally[scene] = (Number(s.tally[scene]) || 0) + 1;
        if (!unique.length && !onlookers.length) return null;
        const signal = (p, k) => ({ personId: String(p.id), kind: k, scene });
        const social = unique.map(p => signal(p, kind)).concat(onlookers.map(p => signal(p, witnessKind)));
        const witnessIds = unique.concat(onlookers).map(p => String(p.id));
        if (setup.EventEffects) setup.EventEffects.noteDeed(unique, onlookers);
        return setup.EventLedger.emit({
            id: `deed040:${scene}:${setup.WorldState.currentDay()}:${s.serial}`,
            source: "worldMemory", family: "playerDeeds", type: "playerDeed", outcome: scene,
            actorIds: unique.map(p => String(p.id)), witnessIds, knownTo: ["player"],
            truth: { scene, kind, witnessKind }, social,
            locationId: Number(settings.locationId) || Number(setup.WorldState.locationId()) || 0
        });
    };

    /* Close family of a person, alive or not: partner, parents, children,
     * siblings, and the household when an old save has lost a link. */
    WM.KIN = Object.freeze(["spouse", "partner", "parent", "child", "sibling"]);
    WM.kin = function (who) {
        const target = personOf(who);
        if (!target || !setup.NPC || !setup.NPC.ensurePopulation) return [];
        const ids = new Set();
        (target.socialLinks || []).forEach(link => {
            if (link && Array.isArray(link.roles) && link.roles.some(role => WM.KIN.includes(role))) ids.add(String(link.targetId));
        });
        if (target.partnerId) ids.add(String(target.partnerId));
        if (target.householdId) setup.NPC.ensurePopulation().forEach(other => {
            if (other && other.id !== target.id && other.householdId === target.householdId
                && (!target.familyId || !other.familyId || other.familyId === target.familyId)) ids.add(String(other.id));
        });
        ids.delete(String(target.id));
        return [...ids].map(personOf).filter(adult).sort((a, b) => String(a.id).localeCompare(String(b.id))).slice(0, 4);
    };

    /* How many times the player did a given deed, every system together. */
    WM.count = scene => Number(WM.state().tally[String(scene)]) || 0;
}(setup.WorldMemory));
