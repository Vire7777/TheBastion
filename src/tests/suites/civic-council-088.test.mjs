/* SOUPIR v0.2.088 — founders, stable seats, visible civic deeds and saved values. */
export function registerCivicCouncil088Tests(h) {
    const { testAt, assert, fs, path, SRC, setup, State, resetExpeditionWorld } = h;
    const C = setup.CouncilHouse, V = setup.CouncilCivic;
    const test = (n, label, fn) => testAt(35000 + n, 'v088 Council founding: ' + label, fn);
    let seed = 0;
    const fresh = (day = 3) => {
        resetExpeditionWorld({
            day, hour: 11, minute: 0, locationId: 11,
            money: 80, infirmaryAssessmentComplete: true,
            infirmaryStage: 'finished', bastionStatus: 'resident',
            rngState: {version:1,seed:'civic-v088-'+(++seed),counters:{},persistent:{}}
        });
        State.passage = 'BastionCouncilHouse';
        const politics = C.ensurePolitics();
        return { politics, members: C.councilMembers() };
    };
    const noTime = fn => {
        const old = setup.GameTime.advance;
        setup.GameTime.advance = () => ({ interrupted: false, elapsedMinutes: 30 });
        try { return fn(); } finally { setup.GameTime.advance = old; }
    };
    test(1, 'seven real adults are chosen and founders are a surviving subset', () => {
        const { politics, members } = fresh();
        assert.equal(members.length, 7);
        assert.equal(new Set(politics.councilIds).size, 7);
        assert(politics.founderIds.length >= 1 && politics.founderIds.length <= 3);
        assert(politics.founderIds.every(id => politics.councilIds.includes(id)));
        assert(members.every(p => p.alive !== false && Number(p.age) >= 18
            && ['founder','successor'].includes(politics.councilOrigins[p.id])));
        assert.equal(politics.version, 2);
    });
    test(17, 'v127 initial councillors are not clandestine crew or escorts', () => {
        const { politics, members } = fresh();
        const gang = new Set(setup.UnderworldSociety.state().crewIds || []);
        assert(members.every(p => !gang.has(p.id) && p.occupation !== 'escort'));
        assert.equal(politics.councilIds.length,7);
    });
    test(2, 'underworld patron is not one of the initial councillors', () => {
        const { politics } = fresh();
        const boss = setup.UnderworldCareer.boss();
        assert(boss && !politics.councilIds.includes(boss.id));
    });
    test(3, 'ninety days bring accountability, never automatic replacement', () => {
        const { politics } = fresh(2);
        const first = politics.councilIds.slice(), firstOrigins = { ...politics.councilOrigins };
        setup.WorldState.setClock(93, 11, 0);
        const reviewed = C.ensurePolitics();
        assert.deepEqual(reviewed.councilIds, first);
        assert.equal(JSON.stringify(reviewed.councilOrigins), JSON.stringify(firstOrigins));
        assert.equal(reviewed.reviewHistory.length, 1);
        assert.equal(reviewed.reviewHistory[0].type, 'accountabilityReview');
    });
    test(4, 'migration of seven valid councillors preserves every seat', () => {
        const { politics } = fresh(15);
        const ids = politics.councilIds.slice();
        politics.version = 1;
        politics.founderIds = [];
        politics.councilOrigins = {};
        setup.WorldState.setClock(310, 10, 0);
        const migrated = C.ensurePolitics();
        assert.deepEqual(migrated.councilIds, ids);
        assert.equal(migrated.version, 2);
        assert(migrated.founderIds.every(id => ids.includes(id)));
    });
    test(5, 'a dead councillor leaves a vacancy; six colleagues are untouched', () => {
        const { politics } = fresh(5);
        const original = politics.councilIds.slice();
        const dead = setup.NPC.personById(original[4]); dead.alive = false;
        const after = C.ensurePolitics();
        assert.equal(after.councilIds.length, 6); // v094 keeps a real vacancy until cooptation
        assert(after.vacancy094 && after.vacancy094.status === 'open');
        assert(!after.councilIds.includes(dead.id));
        assert(original.filter(id => id !== dead.id).every(id => after.councilIds.includes(id)));
        assert.notEqual(dead.councilRole, 'councillor');
        setup.WorldState.setClock(after.vacancy094.decisionDay, 11, 0);
        const filled = C.ensurePolitics();
        assert.equal(filled.councilIds.length, 7);
        assert(filled.councilSeatHistory.some(h => h.vacancyId === after.vacancy094.id));
    });
    test(6, 'serving councillors cannot be conscripted by the Burner List', () => {
        const { members } = fresh();
        assert(members.every(p => setup.BurnerPopulation.occupationProtected(p)));
    });
    test(7, 'a very honest councillor cannot be bought, even with money', () => {
        const { politics, members } = fresh();
        members[0].personality = { ...members[0].personality, honesty: 95 };
        assert(politics.proposal && politics.proposal.status === 'debate');
        const before = setup.Economy.tokens();
        const accepted = noTime(() => C.bribeCouncillor(members[0].id, 'support', 8));
        assert.equal(accepted, false);
        assert.equal(setup.Economy.tokens(), before, "A rejected bribe is physically returned, not destroyed");
        assert.equal(politics.proposal.bribes[members[0].id], 0);
    });
    test(8, 'civic volunteering is not a profession or a Council appointment', () => {
        const { politics } = fresh();
        const before = politics.councilIds.slice();
        assert(noTime(() => V.begin()));
        assert.equal(V.state().joinedDay, 3);
        assert.deepEqual(politics.councilIds, before);
        assert.equal(V.state().sponsorId, null);
    });
    test(9, 'visitor selection never fabricates or moves a resident into the hall', () => {
        fresh(); noTime(() => V.begin());
        const population = setup.NPC.ensurePopulation();
        for (const person of population) if (person.state) person.state.currentLocation = 10;
        assert.equal(V.visitor(), null);
        assert.equal(V.canService('listen'), false);
        assert.equal(setup.NPC.ensurePopulation().length, population.length);
    });
    test(10, 'real assistance transfers exactly one existing water flask', () => {
        const { politics } = fresh(); noTime(() => V.begin());
        const population = setup.NPC.ensurePopulation();
        for (const person of population) if (person.state) person.state.currentLocation = 10;
        const person = population.find(p => p.alive !== false && Number(p.age) >= 18
            && !politics.councilIds.includes(p.id));
        assert(person);
        person.state = person.state || {}; person.state.currentLocation = 11;
        setup.NPCEconomy.ensure(person).waterStock = 0;
        setup.NPCEconomy.ensure(person).foodStock = 2;
        const beforePlayer = setup.Economy.supply('waterFlasks');
        setup.Economy.changeSupply('waterFlasks', 3);
        const supplied = setup.Economy.supply('waterFlasks');
        assert(supplied > beforePlayer);
        const beforeNpc = setup.NPCEconomy.stock(person, 'water');
        assert.equal(V.visitor().id, person.id);
        assert(noTime(() => V.serve('water')));
        assert.equal(setup.Economy.supply('waterFlasks'), supplied - 1);
        assert.equal(setup.NPCEconomy.stock(person, 'water'), beforeNpc + 1);
        assert.equal(V.state().actions[0].personId, person.id);
        assert.equal(V.canService('water'), false);
    });
    test(11, 'a letter without substantial service earns no sponsorship', () => {
        const { politics } = fresh(); noTime(() => V.begin());
        const id = politics.councilIds[0];
        assert(noTime(() => V.writeLetter(id)));
        assert(!V.canReadReply());
        setup.WorldState.setClock(5, 11, 0);
        assert(V.canReadReply());
        assert.equal(noTime(() => V.readReply()), false);
        assert.equal(V.state().sponsorId, null);
        assert.equal(V.state().pendingSponsorId, null);
        assert.equal(politics.councilIds.length, 7);
    });
    test(12, 'real deeds and friendship may earn advice but no councillor seat', () => {
        const { politics } = fresh(); noTime(() => V.begin());
        const id = politics.councilIds[0], member = setup.NPC.personById(id);
        const civic = V.state();
        const residents = setup.NPC.ensurePopulation().filter(p => p.alive !== false
            && Number(p.age) >= 18 && !politics.councilIds.includes(p.id));
        assert(residents.length >= 2);
        civic.actions = [{day:1,kind:'water',personId:residents[0].id},
            {day:2,kind:'listen',personId:residents[1].id}];
        member.playerRelation = { ...member.playerRelation, trust: 70, respect: 70 };
        const ids = politics.councilIds.slice();
        assert(noTime(() => V.writeLetter(id)));
        setup.WorldState.setClock(5, 11, 0);
        assert.equal(noTime(() => V.readReply()), true);
        assert.equal(V.state().sponsorId, id);
        assert.deepEqual(politics.councilIds, ids);
    });
    test(13, 'all four language packs contain the new canon and dynamic labels', () => {
        fresh();
        for (const lang of ['en','fr','es','hu']) {
            const dict = setup.translations[lang];
            for (const key of ['council.civic.charter.1','council.civic.charter.5',
                'council.civic.letter.refused','council.civic.started',
                'council.civic.origin.founder']) assert(dict[key], `${lang}: ${key}`);
            assert(!/\{[^}]+\}/.test(dict['council.civic.charter.5']));
        }
    });
    test(14, 'canonical decisions are explicitly recorded in the source tree', () => {
        const text = fs.readFileSync(path.join(SRC,'docs/current/CANON-POLITIQUE-BASTION-v0.2.088.md'),'utf8');
        for (const term of ['fondateurs','Brûleurs','parrain','conseillers','sauvegardes',
            'réélection','v0.2.088']) assert(text.includes(term),term);
    });
}
