import { createNarrativePolicyBot } from '../narrative-policy-bot-230.mjs';
/* Regression of the synchronous economic snapshot. A cache living for more
 * than one candidate scan could silently change loan eligibility or wages. */
export function registerNarrativeBalance230Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 4340;
    const test = (name, fn) => testAt(order++, `v230 long-run: ${name}`, fn);
    const prepare = () => {
        resetExpeditionWorld({day:4,hour:21,minute:0,locationId:4,bastionMapSeen:true,money:60});
        return setup.NPCState.population();
    };
    test('target memoization is synchronous and never persists to save v3', () => {
        const residents = prepare();
        const person = residents.find(p=>p && p.age>=18);
        assert(person);
        const raw=setup.NPCEconomy.target(person);
        const before = JSON.stringify(State.variables);
        const result=setup.NPCEconomy.withTargetSnapshot(() => {
            const first=setup.NPCEconomy.target(person);
            const second=setup.NPCEconomy.target(person);
            assert.equal(first,second);
            return first;
        });
        assert.deepEqual(result,raw);
        assert.equal(setup.NPCEconomy._targetSnapshot,undefined);
        assert.equal(JSON.stringify(State.variables),before);
        assert.notEqual(setup.NPCEconomy.target(person),result,'cache must not leak to next action');
    });
    test('nested scans and failing callbacks cannot leave stale target values', () => {
        const residents=prepare();
        const person=residents.find(p=>p && p.age>=18);
        const initial=setup.NPCEconomy.target(person);
        const orig=person.homeLocation;
        setup.NPCEconomy.withTargetSnapshot(()=>{
            const outer=setup.NPCEconomy.target(person);
            assert.equal(outer,setup.NPCEconomy.target(person));
            setup.NPCEconomy.withTargetSnapshot(()=>assert.notEqual(setup.NPCEconomy.target(person),outer));
            assert.equal(setup.NPCEconomy.target(person),outer);
            assert.throws(()=>setup.NPCEconomy.withTargetSnapshot(()=>{throw Error('deliberate');}),/deliberate/);
            assert.equal(setup.NPCEconomy.target(person),outer);
        });
        assert.equal(setup.NPCEconomy._targetSnapshot,undefined);
        person.homeLocation = orig===13 ? 10 : 13;
        const changed=setup.NPCEconomy.target(person);
        person.homeLocation=orig;
        assert.notEqual(changed.center,initial.center,'changed housing band must be seen in a later action');
    });
    test('a full-population candidate scan computes a bounded set of bands', () => {
        const residents=prepare();
        // Current v0.2.x starts with 180 real residents; legacy 130 is no longer
        // a valid invariant, but the per-person scan bound still matters.
        assert.equal(residents.length,180);
        const old=setup.NPCEconomy.dependentCount;
        let calls=0;
        setup.NPCEconomy.dependentCount=function(...args){calls++;return old.apply(this,args);};
        try {
            const candidates=setup.NPCAutonomy.candidates(4,setup.NPCAutonomy.ensure());
            assert(Array.isArray(candidates));
            assert(calls<=residents.length+10,`calculated ${calls} target bands for ${residents.length} residents`);
            assert.equal(setup.NPCEconomy._targetSnapshot,undefined);
        } finally {setup.NPCEconomy.dependentCount=old;}
    });
    test('bots cannot invent rumours or social outcomes without public records', () => {
        prepare();
        const seen=setup.NarrativeOpportunities.known(true).length;
        assert.equal(seen,0);
        const bot=createNarrativePolicyBot(setup,'aider');
        try {
            const before=setup.Economy.tokens();
            const serial=setup.EventLedger.ensure().nextSerial;
            const knownBefore=setup.NarrativeOpportunities.known(true).length;
            bot.step();
            assert.equal(bot.summary().actionCount,0);
            assert.equal(bot.summary().firsthandInterviews,0);
            assert.equal(setup.Economy.tokens(),before);
            // Walking can advance the world and generate ordinary autonomous
            // NPC records; the bot must not fabricate *player knowledge*.
            assert(setup.EventLedger.ensure().nextSerial>=serial);
            assert.equal(setup.NarrativeOpportunities.known(true).length,knownBefore);
            assert.equal(bot.summary().knownCases,0);
        } finally {bot.restore();}
    });
    test('failed policy identifiers are rejected before starting an audit', () => {
        assert.throws(()=>createNarrativePolicyBot(setup,'omniscient'),/Unknown narrative policy/);
    });
}
