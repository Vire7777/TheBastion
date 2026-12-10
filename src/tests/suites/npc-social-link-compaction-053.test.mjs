/* v053: sparse NPC social-link storage. Every directed relationship, including
 * secrets and family roles, must remain semantically identical across JSON.
 * This is storage compaction, not social decay or a change to the NPC model. */
export function registerNPCSocialLinkCompaction053Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let serial = 20100;
    const test = (label, run) => testAt(serial++, `v053 resident memory: ${label}`, run);
    const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
    const fields = ["attraction", "love", "jealousy", "resentment", "fear", "secret"];
    const normalize = link => ({ ...link, attraction: Number(link.attraction) || 0,
        love: Number(link.love) || 0, jealousy: Number(link.jealousy) || 0,
        resentment: Number(link.resentment) || 0, fear: Number(link.fear) || 0,
        secret: Boolean(link.secret) });
    const begin = name => {
        resetExpeditionWorld({ rngState: { version: 1, seed: `npc053:${name}`,
            counters: {}, persistent: {} } });
        State.variables.npcLinksSparse053 = false; // act like a v052 save
        const population = setup.NPCState.population();
        return {population, first: population.find(person => person && person.socialLinks?.length)};
    };
    test('legacy v052 zeros migrate once without changing nonzero scores or identities', () => {
        const {population, first} = begin('legacy');
        const before = JSON.stringify(population.map(person => [person?.id, person?.socialLinks]));
        for (const person of population) for (const link of person?.socialLinks || []) {
            for (const key of fields) if (link[key] == null) link[key] = key === 'secret' ? false : 0;
        }
        const expected = population.map(person => (person?.socialLinks || []).map(normalize));
        const removed = setup.NPCState.compactNeutralSocialLinks053(population);
        assert(removed > 100);
        assert.equal(State.variables.npcLinksSparse053, true);
        assert.deepEqual(population.map(person => (person?.socialLinks || []).map(normalize)), expected);
        assert.equal(setup.NPCState.compactNeutralSocialLinks053(population), 0);
        assert(first && typeof before === 'string');
    });
    test('zero and false dimensions are absent, not replaced by another value', () => {
        const {population} = begin('zeros');
        const p = {id:'npc053:first',socialLinks:[{targetId:'npc053:second',roles:['coworker'],
            affinity:0,trust:0,respect:0,attraction:0,love:0,jealousy:0,resentment:0,fear:0,secret:false}]};
        population.push(p);
        setup.NPCState.compactNeutralSocialLinks053(population);
        const link=p.socialLinks[0];
        for(const key of fields) assert.equal(own(link,key),false,key);
        assert.equal(link.targetId,'npc053:second');
        assert.deepEqual(link.roles,['coworker']);
        assert.equal(link.affinity,0);
    });
    test('all positive and negative dimensions plus true secret are preserved exactly', () => {
        const {population} = begin('value');
        const link={targetId:'npc053:rival',roles:['enemy','inLove'],affinity:-100,trust:60,
            respect:-22,attraction:87,love:13,jealousy:99,resentment:85,fear:65,secret:true};
        population.push({id:'npc053:sample',socialLinks:[link]});
        const original=JSON.stringify(link);
        setup.NPCState.compactNeutralSocialLinks053(population);
        assert.equal(JSON.stringify(link),original);
    });
    test('new link keeps canonical fields and lazily writes all optional scores', () => {
        begin('new');
        const p={id:'npc053:new',socialLinks:[]};
        const link=setup.NPC.ensureLink(p,'npc053:target');
        assert.equal(link.roles.length,0);
        for(const key of fields) assert(!own(link,key),key);
        setup.NPC.addRole(p,'npc053:target','lover',{attraction:75,love:44,
            jealousy:21,resentment:-5,fear:12,secret:true});
        for (const [key,value] of Object.entries({attraction:75,love:44,jealousy:21,
            resentment:-5,fear:12,secret:true})) assert.equal(link[key],value,key);
        assert.deepEqual(Array.from(link.roles),['lover']);
    });
    test('later neutralizing nonzero dimensions deletes only neutral values',()=>{
        begin('neutralize');
        const p={id:'npc053:n',socialLinks:[]};
        setup.NPC.addRole(p,'npc053:t','rival',{jealousy:80,resentment:50,secret:true});
        setup.NPC.addRole(p,'npc053:t','friend',{jealousy:0,resentment:0,secret:false});
        const l=p.socialLinks[0];
        assert(!own(l,'jealousy')&&!own(l,'resentment')&&!own(l,'secret'));
        assert(l.roles.includes('rival')&&l.roles.includes('friend'));
    });
    test('relationship membership and kinship are unchanged',()=>{
        const {population}=begin('family');
        const parent=population.find(p=>p?.socialLinks?.some(l=>(l.roles||[]).includes('parent')));
        assert(parent);
        const childId=parent.socialLinks.find(l=>l.roles.includes('parent')).targetId;
        const child=population.find(p=>p?.id===childId);
        assert(child);
        const before=setup.NPC.areCloseFamily(parent,child);
        setup.NPCState.compactNeutralSocialLinks053(population);
        assert.equal(setup.NPC.areCloseFamily(parent,child),before);
        assert.equal(before,true);
    });
    test('historical playerMemory and related EventLedger bytes do not change',()=>{
        const {population}=begin('memories');
        const mem=JSON.stringify(population.map(p=>p?.playerMemory));
        const ledger=JSON.stringify(State.variables.eventLedger??null);
        setup.NPCState.compactNeutralSocialLinks053(population);
        assert.equal(JSON.stringify(population.map(p=>p?.playerMemory)),mem);
        assert.equal(JSON.stringify(State.variables.eventLedger??null),ledger);
    });
    test('JSON restore preserves compact link and enables later new relationship changes',()=>{
        const {population}=begin('json');
        setup.NPCState.compactNeutralSocialLinks053(population);
        const owner=population.find(p=>p?.socialLinks?.length);
        const target=owner.socialLinks[0].targetId;
        const oldRoles=[...owner.socialLinks[0].roles];
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const restored=setup.NPC.ensurePopulation();
        const reloaded=restored.find(p=>p.id===owner.id);
        assert(reloaded);
        setup.NPC.addRole(reloaded,target,'workmate',{attraction:35,jealousy:0,secret:true});
        const link=setup.NPC.getLink(reloaded,target);
        assert.equal(link.attraction,35);
        assert.equal(link.secret,true);
        assert(oldRoles.every(role=>link.roles.includes(role)));
    });
    test('legacy v052 save with missing flag is transparently migrated on ensurePopulation',()=>{
        const {first}=begin('autoload');
        const link=first.socialLinks[0];
        link.attraction=0;link.love=0;link.secret=false;
        delete State.variables.npcLinksSparse053;
        setup.NPC.ensurePopulation();
        assert.equal(State.variables.npcLinksSparse053,true);
        assert(!own(link,'attraction')&&!own(link,'love')&&!own(link,'secret'));
    });
    test('population migration does not consume a random draw or reorder people',()=>{
        const {population}=begin('rng');
        const ids=population.map(p=>p?.id);
        const rng=JSON.stringify(State.variables.rngState);
        setup.NPCState.compactNeutralSocialLinks053(population);
        assert.deepEqual(population.map(p=>p?.id),ids);
        assert.equal(JSON.stringify(State.variables.rngState),rng);
    });
}
