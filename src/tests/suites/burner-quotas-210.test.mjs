/* v0.2.010 - diplomacy-dependent human List demands, without invented victims. */
export function registerBurnerQuotas210Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const E=setup.ExpeditionYard;
    let next=7640;
    const test=(label,fn)=>testAt(next++,`v010 Burner quotas: ${label}`,fn);
    const counts=d=>JSON.parse(JSON.stringify(E.burnerHumanCohorts(d)));
    const total=d=>E.burnerDemandHumanCount(d);
    const keys=['children','adolescents','adults'];
    const reset=(seed='v010-quotas')=>resetExpeditionWorld({day:1,hour:8,minute:0,locationId:10,
        bastionMapSeen:true,rngState:{version:1,seed,counters:{},persistent:{}}});
    const assertBounds=(d,context)=>{
        const c=counts(d);
        for(const key of keys){
            assert(c[key]>=E.BURNER_HUMAN_QUOTA_MIN[key],`${context}: missing ${key}`);
            assert(c[key]<=E.BURNER_HUMAN_QUOTA_MAX[key],`${context}: excess ${key}`);
        }
        assert(total(d)>=3&&total(d)<=9,`${context}: total ${total(d)} outside [3,9]`);
    };
    test('calm relations ask exactly 1 child, 1 teen, 1 adult (3 total)',()=>{
        for(const tension of [0,5,15,20])for(let day=7;day<=700;day+=7){
            const d=E.generateBurnerDemand(day,tension);
            assert.deepEqual(counts(d),{children:1,adolescents:1,adults:1});
            assert.equal(total(d),3);
        }
    });
    test('normal relations average 3 children + 2 teens + 1 adult (6)',()=>{
        const sum={children:0,adolescents:0,adults:0};let n=0;const sizes=new Set();
        for(let day=7;day<=7000;day+=7){
            const d=E.generateBurnerDemand(day,45);
            assertBounds(d,`ordinary due day ${day}`);
            for(const key of keys)sum[key]+=counts(d)[key];
            sizes.add(total(d));n++;
        }
        assert.equal(sum.adults,n);
        assert(Math.abs(sum.children/n-3)<0.1,`children mean ${sum.children/n}`);
        assert(Math.abs(sum.adolescents/n-2)<0.1,`adolescents mean ${sum.adolescents/n}`);
        assert(Math.abs((sum.children+sum.adolescents+sum.adults)/n-6)<0.1);
        assert(sizes.has(5)&&sizes.has(6)&&sizes.has(7),`ordinary week sizes ${[...sizes]}`);
    });
    test('hostile relations ask 4 children, 3 teens, 2 adults (9 total)',()=>{
        for(const tension of [80,90,100])for(let day=7;day<=700;day+=7){
            const d=E.generateBurnerDemand(day,tension);
            assert.deepEqual(counts(d),{children:4,adolescents:3,adults:2});
            assert.equal(total(d),9);
        }
    });
    test('demands respond monotonically to worsening diplomacy without jumps beyond caps',()=>{
        for(let day=7;day<=2100;day+=7){
            let previous=null;
            for(const tension of [0,10,20,23,29,34,35,45,60,64,72,79,80,90,100]){
                const demand=E.generateBurnerDemand(day,tension);
                const bands=counts(demand);
                assertBounds(demand,`day ${day} at tension ${tension}`);
                if(previous)for(const key of keys)assert(bands[key]>=previous[key],
                    `day ${day} tension ${tension} decreased cohort ${key}`);
                previous=bands;
            }
        }
    });
    test('human categories always exactly add up to adults requested',()=>{
        for(let dueDay=7;dueDay<=3500;dueDay+=7)for(const tension of [0,25,45,70,90]){
            const d=E.generateBurnerDemand(dueDay,tension);
            assert.equal(d.youngWomen+d.youngMen+d.olderAdults+d.adultWorkers,counts(d).adults);
            assertBounds(d,`adult categories ${dueDay}`);
        }
    });
    test('late revisions can change supplies but cannot violate 1/1/1..4/3/2',()=>{
        let revised=0,highRevisions=0,lowRevisions=0;
        for(let day=7;day<=14000;day+=7)for(const tension of [0,10,20,25,35,45,60,70,80,90,100]){
            const initial=E.generateBurnerDemand(day,tension);
            const plan=E.generateBurnerRevisionPlan(day,tension,initial);
            assertBounds(initial,`initial day ${day} t${tension}`);
            if(!plan)continue;
            revised++;
            assertBounds(plan.after,`revised day ${day} t${tension}`);
            assert.deepEqual(counts(plan.after),counts(initial),
                `late material revisions cannot silently inflate weekly human averages at t${tension}`);
            assert([1,2].includes(day-plan.day));
            if(tension<=20){lowRevisions++;assert.deepEqual(counts(plan.after),{children:1,adolescents:1,adults:1});}
            if(tension>=80){highRevisions++;assert.deepEqual(counts(plan.after),{children:4,adolescents:3,adults:2});}
        }
        assert(revised>100&&lowRevisions>0&&highRevisions>0);
    });
    test('a posted List cannot silently change when the current tension changes',()=>{
        reset();setup.NPC.ensurePopulation();
        const yard=E.ensure({skipRelics:true});
        yard.burners.tension=20;
        const tribute=E.ensureBurnerTributeState(yard);
        E.prepareBurnerTributeCycle(tribute,21);
        const announce=tribute.announcementDay;
        E.processBurnerDay(yard,announce-1);
        assert.equal(tribute.initialDemand,null);
        yard.burners.tension=90;
        E.processBurnerDay(yard,announce);
        assert.deepEqual(counts(tribute.initialDemand),{children:4,adolescents:3,adults:2});
        const original=JSON.stringify(tribute.initialDemand);
        yard.burners.tension=0;
        E.announceBurnerTribute(tribute,0);
        assert.equal(JSON.stringify(tribute.initialDemand),original);
        // Existing announced demand survives save/restore.
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.deepEqual(counts(E.ensure({skipRelics:true}).burners.tribute.initialDemand),
            {children:4,adolescents:3,adults:2});
    });
    test('real nominations honor ceilings, protected jobs, and identity persistence',()=>{
        reset();const B=setup.BurnerPopulation;setup.NPC.ensurePopulation();
        for(const tension of [0,45,90]){
            const due=21+tension;
            const demand=E.generateBurnerDemand(due,tension);
            const chosen=B.selectDetailed(demand,due);
            assert(chosen.ids.length<=total(demand));
            assert.equal(new Set(chosen.ids).size,chosen.ids.length);
            for(const id of chosen.ids){
                const person=setup.NPCState.personById(id);
                assert(person && !B.occupationProtected(person));
                assert(B.matchesDemand(person,chosen.categories[id]));
            }
            const all=B.counts();const taken={children:0,adolescents:0,adults:0};
            chosen.ids.forEach(id=>{taken[B.group(setup.NPCState.personById(id))]++;});
            for(const key of keys)assert(all[key]-taken[key]>=B.bounds(key).min);
        }
    });
}
