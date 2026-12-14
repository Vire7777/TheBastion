/* Headless full-time simulation policy. All world advances are 15-minute game
 * ticks, not WorldState.setClock day-skips. Routes do not inspect private
 * records: the bot hears only published gossip in places it visits.
 * Existing long-run survivor bot handles food/work/sleep; this helper adds
 * a choice of social behaviour without bypassing ordinary event APIs. */
export function createNarrativePolicyBot(setup, policy, options = {}) {
    const supported = ['aider', 'exploiter', 'ignorer'];
    if (!supported.includes(policy)) throw new Error('Unknown narrative policy: ' + policy);
    const seen = new Set();
    const facts = new Map();
    const choices = [];
    let conversations = 0;
    let inspections = 0;
    let queries = 0;
    let latestDay = 0;
    let passiveCount = 0;
    const originalArrive = setup.World.arrive;
    setup.World.arrive = function (...args) {
        const result = originalArrive.apply(this, args);
        const heard = setup.ResidentEchoes.passing(setup.WorldState.locationId());
        // This headless player explicitly reads the rendered words; preparation
        // alone never becomes knowledge. The normal UI supplies a connected DOM.
        const viewed = heard?.text && setup.ResidentEchoes.commitRendered(heard,
            {isConnected:true,textContent:heard.text});
        if (viewed && heard.fact && !seen.has(heard.fact.id)) {
            seen.add(heard.fact.id); facts.set(heard.fact.id, setup.WorldState.currentDay()); passiveCount++;
        }
        return result;
    };
    function attemptHear(place) {
        const prior = new Set(Object.keys(setup.Rumours.ensure().knowledge));
        const result = setup.ResidentEchoes.prepare(place, false);
        const viewed = result?.text && setup.ResidentEchoes.commitRendered(result,
            {isConnected:true,textContent:result.text});
        if (viewed && result.fact && !seen.has(result.fact.id)) {
            seen.add(result.fact.id); facts.set(result.fact.id, setup.WorldState.currentDay());
        }
        return Boolean(viewed && !prior.has(result.fact.id));
    }
    function step() {
        const day = setup.WorldState.currentDay();
        if (day === latestDay || !setup.WorldState.hasSeenMap()) return;
        latestDay = day;
        // Route is fixed in advance by day; it never reads the hidden ledger.
        const route = [6, 4, 10, 7, 8, 9, 4];
        const place = route[(day - 2 + route.length * 100) % route.length];
        const previous = setup.WorldState.locationId();
        if (previous !== place) {
            const minutes = setup.World.travelMinutes(previous, place);
            if (minutes > 0) setup.GameTime.advance(minutes, { source: 'travel', suppressEvents: true });
            setup.World.arrive(place);
        }
        // All three comparison bots invest the same listening effort. Their
        // decisions, not privileged information or exposure, are compared.
        const heard = attemptHear(place);
        if (heard) { queries++; setup.GameTime.advance(15, { source: 'ambient', suppressEvents: true }); }
        if (policy === 'ignorer') return;
        const active = setup.NarrativeOpportunities.known(true);
        const candidates = active.filter(item => !item.choice);
        for (const item of candidates) {
            // Find an actual person at their current public place before
            // claiming a firsthand interview. No remote omniscient dialogue.
            if (item.level < 2 && !item.statement) {
                const person = item.target;
                const location = Number(person.state?.currentLocation);
                if (location >= 1 && location <= 13 && !person.state?.currentVenue) {
                    const now = setup.WorldState.locationId();
                    if (now !== location) {
                        const travel = setup.World.travelMinutes(now, location);
                        if (travel > 0) setup.GameTime.advance(travel, { source: 'travel', suppressEvents: true });
                        setup.World.arrive(location);
                    }
                    if (setup.NPC.presentAt(location).some(other => other.id === person.id)) {
                        const originalRoll=setup.NarrativeOpportunities.roll;
                        try {
                            // Isolate the economic choice in an explicitly
                            // seeded comparison; never force an ordinary game
                            // witness to agree in the unseeded simulation.
                            if (options.cooperativeWitness && item.id===options.seededCaseId?.())
                                setup.NarrativeOpportunities.roll=()=>0;
                            setup.NarrativeOpportunities.firsthand(item.id, person.id);
                        } finally {setup.NarrativeOpportunities.roll=originalRoll;}
                        conversations++;
                        setup.GameTime.advance(15, { source: 'conversation', suppressEvents: true });
                    }
                }
            }
            const updated = setup.NarrativeOpportunities.caseFor(item.id);
            if (!updated || !updated.actionable) continue;
            let verb = null;
            const actionsAvailable = setup.NarrativeOpportunities.available(updated);
            if (policy === 'aider') {
                if (actionsAvailable.includes('help')) verb = 'help';
                else if (actionsAvailable.includes('inspect')) verb = 'inspect';
            } else if (policy === 'exploiter') {
                if (actionsAvailable.includes('silence')) verb = 'silence';
                else if (actionsAvailable.includes('bargain')) verb = 'bargain';
            }
            if (!verb) continue;
            if (verb==='help') {
                const required=Math.min(updated.kind==='wagePressure'?6:4,
                    Math.max(0,setup.NPCEconomy.MAX_WALLET-setup.NPCAutonomy.wallet(updated.target)));
                if (!required || setup.Economy.tokens()<required) continue;
            }
            if (verb === 'inspect') inspections++;
            const beforeTokens = setup.Economy.tokens();
            const beforeMinute = setup.WorldState.absoluteMinute();
            const text = setup.NarrativeOpportunities.act(item.id, verb);
            const decision = setup.NarrativeOpportunities.decision(item.id);
            choices.push({day, eventId:item.id, type:item.kind, action:verb,
                result:decision?.outcome || decision?.choice || '',
                tokenDelta:setup.Economy.tokens()-beforeTokens,
                gameMinutes:setup.WorldState.absoluteMinute()-beforeMinute,
                message:String(text).slice(0,100)});
            break; // At most one intervention each day.
        }
    }
    function summary() {
        const cases = setup.NarrativeOpportunities.known(false);
        return {policy, rumoursNew:seen.size, passiveCount, deliberateListening:queries,
            firsthandInterviews:conversations, inspections, actions:choices,
            actionCount:choices.length, knownCases:cases.length,
            actionableCases:cases.filter(entry=>entry.actionable).length};
    }
    return { step, summary, restore() {setup.World.arrive=originalArrive;} };
}
