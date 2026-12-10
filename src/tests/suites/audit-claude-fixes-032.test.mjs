/* v032: address verified audit defects without changing the discovery contract. */
export function registerAuditClaudeFixes032Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld} = h;
    let serial=9200;
    const test=(name,fn)=>testAt(serial++,`v032 audit: ${name}`,fn);
    const reset=(seed='audit-032')=>{
        resetExpeditionWorld({day:1,hour:10,minute:0,locationId:10,
            bastionMapSeen:true,rngState:{version:1,seed,counters:{},persistent:{}}});
        setup.NPC.ensurePopulation();
        return setup.BurnerPopulation;
    };
    test('French youth clues and follow-up buttons use proper diacritics',()=>{
        const fr=setup.translations.fr;
        assert(fr['perspective018.askMentor'] || fr['perspective018.askUnknown']);
        const lines=Object.entries(fr).filter(([k])=>k.startsWith('perspective018.') || k.startsWith('discovery019.'));
        assert(lines.length>20);
        for(const [,line] of lines) {
            assert(!/\b(memes|lecons|s'eviter|restee|a change|s'est passe|a remarque)\b/.test(line),line);
        }
    });
    test('Spanish relatives use gendered kinship and do not say father OR mother',()=>{
        const es=setup.translations.es;
        assert(es['burner200.voice.childRelative.male'].includes('padre'));
        assert(es['burner200.voice.childRelative.female'].includes('madre'));
        assert(es['burner200.voice.sibling.male'].includes('hermano'));
        assert(es['burner200.voice.sibling.female'].includes('hermana'));
        assert(!es['burner200.voice.childRelative'].includes('padre o mi madre'));
        assert(!es['burner200.voice.sibling'].includes('hermano o hermana'));
    });
    test('French interpersonal rumours do not assume both women are masculine',()=>{
        const fr=setup.translations.fr['npc.autonomy.rumour.quarrel'];
        assert(fr.includes('{actor}') && fr.includes('{target}'));
        assert(!fr.includes('disputés') && !fr.includes('ils travaillaient'));
    });
    test('an archived resident keeps their historical career grades but loses active runtime fields',()=>{
        const B=reset('grade-history-032');
        const person=B.alive().find(p=>p.age>=18&&!B.occupationProtected(p));
        assert(person);
        person.forgeGrade=2;
        person.courierGrade=1;
        person.temporaryBaggage='archive must remove this';
        assert(B.applyLoss(person,7,7));
        assert.equal(person.archivedResident,true);
        assert.equal(person.forgeGrade,2);
        assert.equal(person.courierGrade,1);
        assert.equal(person.temporaryBaggage,undefined);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.NPCState.personById(person.id).forgeGrade,2);
    });
    test('immigrant guardian is at least ten years older than every child or teen in their household',()=>{
        const B=reset('guardians-032');
        const family=B.addFamily({a:1,c:0,t:2,kind:'guardian'},8);
        const adult=family.find(p=>p.age>=18),young=family.filter(p=>p.age<18);
        assert(adult && young.length===2);
        assert(young.every(p=>adult.age-p.age>=10));
        assert(young.every(p=>p.socialLinks.some(l=>l.targetId===adult.id && l.roles.includes('ward'))));
    });
    test('an immigrant couple can actually be selected when adult demand is one and cohort room exists',()=>{
        const B=reset('couple-possible-032');
        const kids=B.alive().filter(p=>p.age<13);
        kids.slice(0,6).forEach(p=>p.alive=false);
        const adult=B.alive().find(p=>p.age>=18&&!B.occupationProtected(p));
        adult.alive=false;
        assert.equal(B.arrivalNeeds().adults,1);
        const original=B.unit;
        try {
            B.unit=k=>k.includes(':couple:')?0:original(k);
            B.arrivalsForWeek(8);
        } finally {B.unit=original;}
        const arrived=B.state().arrivals.filter(e=>e.day===8&&e.kind==='couple');
        assert(arrived.length>=1,'the recipe must be reachable rather than dead code');
        const family=arrived[0].members.map(id=>setup.NPCState.personById(id));
        const parents=family.filter(p=>p.age>=18);
        assert.equal(parents.length,2);
        assert.equal(parents[0].partnerId,parents[1].id);
        assert(parents.every(p=>p.age-family.filter(x=>x.age<18).reduce((max,x)=>Math.max(max,x.age),0)>=18));
        assert(B.counts().adults<=B.bounds('adults').max);
    });
    test('couple chance never overrides adult capacity or generates a family without a real deficit',()=>{
        const B=reset('couple-bounds-032');
        assert.equal(B.arrivalNeeds().adults,0);
        const original=B.unit;
        try {B.unit=k=>k.includes(':couple:')?0:original(k);
            assert.equal(B.arrivalsForWeek(8).length,0);
        } finally {B.unit=original;}
        assert.equal(B.state().arrivals.length,0);
    });
    test('original 180 residents and no autonomous player-knowledge bonus',()=>{
        const B=reset('player-ignorance-032');
        assert.deepEqual(JSON.parse(JSON.stringify(B.counts())),{children:30,adolescents:20,adults:130});
        const all=setup.EventLedger.all ? setup.EventLedger.all() : [];
        assert(!all.some(record=>record.source==='coupleMigrationReward'));
    });
}
