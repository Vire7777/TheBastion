/* QA-only adaptive human player behaviour: explore first, then revisit people
 * whose stories the player actually heard. Decisions may consult ONLY past
 * witnessed encounters and player-known threads, not NPC schedules, hidden
 * events, next-stage locations, or future story conditions. */
export const DISTRICTS = Object.freeze([2, 9, 3, 11, 5, 7, 1, 8, 12, 6, 10, 4]);

function unitHash(value) {
    let h = 2166136261;
    for (const character of String(value)) {
        h = Math.imul(h ^ character.codePointAt(0), 16777619) >>> 0;
    }
    return (h >>> 0) / 4294967296;
}

export function createExplorateurFidele({seed = 'A', districts = DISTRICTS} = {}) {
    const contacts = new Map();
    const visits = new Map();
    const stats = {
        profile: 'explorateur-fidele', seed, daysPlanned: 0,
        explorationVisits: 0, returnVisits: 0, returnMeetings: 0,
        returnWithoutTarget: 0, newStoryContacts: 0,
        physicalTravelMinutes: 0, travelSegments: 0,
        decisions: [], observedContacts: 0
    };
    let previousDestination = null;
    const route = [...districts];
    if (!route.length || new Set(route).size !== route.length) throw Error('Distinct districts required');

    function observe({personId, locationId, day, minuteOfDay, knownStory = false, newStoryIds = []}) {
        const id = String(personId || '');
        const loc = Number(locationId);
        const at = Number(day);
        if (!id || !route.includes(loc) || !Number.isFinite(at)) return;
        let c = contacts.get(id);
        if (!c) {
            c = {id, firstSeenDay: at, lastSeenDay: at, knownStory: false,
                seenLocations: new Map(), learnedThreads: new Set(), meetingCount: 0,
                returnMeetings: 0};
            contacts.set(id, c);
        }
        c.meetingCount++;
        c.lastSeenDay = at;
        const prev = c.seenLocations.get(loc) || {count: 0, lastDay: 0, times: []};
        prev.count++;
        prev.lastDay = at;
        prev.times.push(Number(minuteOfDay) || 0);
        if (prev.times.length > 6) prev.times.shift();
        c.seenLocations.set(loc, prev);
        for (const thread of newStoryIds) if (thread) c.learnedThreads.add(String(thread));
        const wasKnown = c.knownStory;
        c.knownStory = Boolean(c.knownStory || knownStory || c.learnedThreads.size);
        if (!wasKnown && c.knownStory) stats.newStoryContacts++;
        stats.observedContacts = contacts.size;
    }

    function choose(day) {
        const now = Number(day) || 1;
        const known = [...contacts.values()].filter(c => c.knownStory);
        // Exploration starts overwhelmingly likely. The increase follows stories
        // the PLAYER has learned, not elapsed world time or secret NPC stories.
        const followProbability = Math.min(0.78, 0.06 + Math.min(0.64, known.length * 0.11));
        const shouldReturn = Boolean(known.length) && unitHash(`${seed}:${now}:intent`) < followProbability;
        let decision = null;
        if (shouldReturn) {
            const ranked = known.map(c => {
                // Remember locations of prior real meetings, not current whereabouts.
                const candidateSites = [...c.seenLocations.entries()].map(([loc, site]) => ({
                    loc, site, weight: site.count + Math.min(30, now - site.lastDay) / 10
                })).sort((a, b) => b.weight - a.weight || a.loc - b.loc);
                const which = Math.floor(unitHash(`${seed}:${now}:${c.id}:site`) * candidateSites.length);
                const dest = candidateSites[which].loc;
                const lastRevisit = c.lastTargetedDay || -50;
                const score = c.learnedThreads.size * 4 + Math.min(35, now - c.lastSeenDay) / 6
                    + Math.min(12, now - lastRevisit) / 8
                    - (lastRevisit >= now - 2 ? 9 : 0)
                    - (previousDestination === dest ? 2 : 0);
                return {c, dest, score};
            }).sort((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id));
            if (ranked.length) {
                const picked = ranked[0];
                picked.c.lastTargetedDay = now;
                decision = {kind: 'return', destination: picked.dest,
                    targetId: picked.c.id, targetStoryThreads: picked.c.learnedThreads.size,
                    knownStoryContacts: known.length, followProbability};
            }
        }
        if (!decision) {
            const ordered = route.map(loc => ({loc, count: visits.get(loc) || 0,
                tie: unitHash(`${seed}:${now}:${loc}:explore`)}));
            ordered.sort((a, b) => a.count - b.count || a.tie - b.tie);
            const chosen = ordered.find(x => x.loc !== previousDestination) || ordered[0];
            decision = {kind: 'explore', destination: chosen.loc, targetId: null,
                knownStoryContacts: known.length, followProbability};
        }
        previousDestination = decision.destination;
        visits.set(decision.destination, (visits.get(decision.destination) || 0) + 1);
        stats.daysPlanned++;
        if (decision.kind === 'return') stats.returnVisits++;
        else stats.explorationVisits++;
        if (stats.decisions.length < 500) stats.decisions.push({day: now, ...decision});
        return decision;
    }

    function afterVisit(decision, speakerIds) {
        if (decision?.kind !== 'return') return;
        const ids = new Set(speakerIds || []);
        if (ids.has(decision.targetId)) {
            stats.returnMeetings++;
            const c = contacts.get(decision.targetId);
            if (c) c.returnMeetings++;
        } else stats.returnWithoutTarget++;
    }

    function travel(minutes) {
        const n = Math.max(0, Number(minutes) || 0);
        if (!n) return;
        stats.travelSegments++;
        stats.physicalTravelMinutes += n;
    }

    function summary() {
        return {...stats, uniqueDistrictsVisited: visits.size,
            storyContacts: [...contacts.values()].filter(c => c.knownStory).length,
            knownThreads: [...new Set([...contacts.values()].flatMap(c => [...c.learnedThreads]))].length,
            contacts: [...contacts.values()].map(c => ({id: c.id,
                knownStory: c.knownStory, firstSeenDay: c.firstSeenDay,
                lastSeenDay: c.lastSeenDay, meetingCount: c.meetingCount,
                returnMeetings: c.returnMeetings,
                heardThreads: [...c.learnedThreads],
                observedLocations: [...c.seenLocations.keys()]}))};
    }
    return {observe, choose, afterVisit, travel, summary};
}
