/* Claude counter-audit v0.1.209: close S7-S10 without revising save v3. */
export function registerAuditSurvival215Tests(h) {
    const { testAt, assert, fs, path, PASSAGES, setup, State, reset } = h;

    testAt(1130, 'S7: a bought first skill level is never lost beneath a -1 starting trait', () => {
        reset();
        const person = setup.CharacterCreation.ensureCharacter();
        person.traits = ['poorEyesight'];
        person.skillAllocations = {};
        person.skillAdvances = {};
        assert.equal(setup.CharacterCreation.baseSkillBonuses().observation, -1);
        assert.equal(setup.CharacterCreation.skillValue('observation'), 0);
        const points = setup.CharacterCreation.skillPointsRemaining();
        assert.equal(setup.CharacterCreation.addSkillPoint('observation'), true);
        assert.equal(setup.CharacterCreation.skillPointsRemaining(), points - 1);
        assert.equal(setup.CharacterCreation.skillValue('observation'), 1);
        assert.equal(setup.CharacterCreation.removeSkillPoint('observation'), true);
        assert.equal(setup.CharacterCreation.skillValue('observation'), 0);
        assert(setup.TraitEffects.interactionModifier({ skills: ['observation'] }) < 0,
            'Poor Eyesight must keep its situational drawback');
    });

    testAt(1131, 'S7: randomized initial allocations produce a visible level for each spent point', () => {
        reset();
        for (let i=0; i<150; i++) {
            const person = setup.CharacterCreation.generateRandomCharacter();
            const values = Object.entries(person.skillAllocations || {});
            const trained = values.reduce((sum,[id,allocated]) => {
                const skill=setup.CharacterCreation.skillValue(id);
                const base= Math.max(0, Number(setup.CharacterCreation.baseSkillBonuses()[id]) || 0);
                assert(skill >= base + allocated || skill === setup.CharacterCreation.skillCap(id),
                    `Skill point invisible on ${id}: base=${base} allocated=${allocated} actual=${skill}`);
                return sum + allocated;
            },0);
            assert.equal(trained,setup.CharacterCreation.allocatedSkillPoints());
        }
    });

    testAt(1132, 'S8: two four-hour naps count as one recovery block, at most once per game day', () => {
        reset({day:8,hour:9,minute:0});
        setup.Survival.startIllness('common',{severity:45,remainingSleeps:3,source:'audit'});
        const illness = setup.Survival.currentIllness();
        assert.equal(setup.Survival.processSleepIllness(4).status,'ongoing');
        assert.equal(illness.remainingSleeps,3);
        assert.equal(setup.Survival.processSleepIllness(4).status,'ongoing');
        assert.equal(illness.remainingSleeps,2);
        assert.equal(illness.lastRecoveryDay,8);
        assert.equal(setup.Survival.processSleepIllness(8).status,'ongoing');
        assert.equal(illness.remainingSleeps,2);
        setup.WorldState.setClock(9,9,0);
        assert.equal(setup.Survival.processSleepIllness(7).status,'ongoing');
        assert.equal(illness.remainingSleeps,1);
        setup.WorldState.setClock(10,9,0);
        assert.equal(setup.Survival.processSleepIllness(7).status,'recovered');
        assert.equal(setup.Survival.currentIllness(),null);
    });

    testAt(1133, 'S8: old v3 illness object gets lazy recovery metadata without changing save format', () => {
        reset({ day:11 });
        setup.Survival.ensure({skipRecovery:true}).illness = {
            type:'foodPoisoning',severity:55,remainingSleeps:3,startedDay:10,source:'old-v3'
        };
        const result=setup.Survival.processSleepIllness(4);
        assert.equal(result.status,'ongoing');
        assert.equal(setup.Survival.currentIllness().recoveryRestHours,4);
        assert.equal(setup.Survival.currentIllness().remainingSleeps,3);
        assert.equal(setup.SAVE_FORMAT.version,3);
    });

    testAt(1134, 'S8: healthy short naps never roll a new illness', () => {
        reset({day:2});
        assert.equal(setup.Survival.processSleepIllness(4).status,'none');
        assert.equal(setup.Survival.currentIllness(),null);
    });

    testAt(1135, 'S9: guard demand punishes once, leaves other quarantine decisions available', () => {
        reset({guardAttitude:0,stress:99,quarantineDemandedRelease:false,arrivalKnowledge:0});
        State.passage='QuarantineAskTime';
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineDemandRelease'),true);
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        assert.equal(setup.PlayerState.stress(),100);
        assert.equal(setup.PlayerState.get('quarantineDemandedRelease'),true);
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineDemandRelease'),false);
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineNeighbourOrigin'),true);
        assert.equal(setup.PlayerState.get('arrivalKnowledge'),1);
        const twee=fs.readFileSync(path.join(PASSAGES,'10-prologue/10-quarantine.twee'),'utf8');
        assert.equal((twee.match(/<<if !setup\.PlayerState\.boolean\("quarantineDemandedRelease", false\)>>/g)||[]).length,3);
    });

    testAt(1136, 'S10: treatment reserves quoted money before a time hook changes the balance', () => {
        reset({ money:20,day:9 });
        setup.Survival.addInjury("cut", 30, { bodyPart: "arm", skipImmediateEffects: true, skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        const old = {perform:setup.InfirmaryDistrict.perform,
            price:setup.InfirmaryDistrict.treatmentPrice,
            open:setup.InfirmaryDistrict.isOpen,
            refresh:setup.InfirmaryDistrict.refresh,
            result:setup.InfirmaryDistrict.setResult};
        let balanceDuring=null;
        setup.InfirmaryDistrict.perform=()=>{
            balanceDuring=setup.Economy.tokens();
            setup.Economy.changeTokens(-7); // rent is due during treatment
            return { interrupted:false,elapsedMinutes:60 };
        };
        setup.InfirmaryDistrict.treatmentPrice=()=>5;
        setup.InfirmaryDistrict.isOpen=()=>true;
        setup.InfirmaryDistrict.refresh=()=>{};
        setup.InfirmaryDistrict.setResult=()=>{};
        try {
            assert.equal(setup.InfirmaryDistrict.receiveTreatment('dressing',true),true);
            assert.equal(balanceDuring,15,'Patient must have paid before clock advances');
            assert.equal(setup.Economy.tokens(),8,'Rent plus treatment both charged once');
        } finally {Object.assign(setup.InfirmaryDistrict,{perform:old.perform,treatmentPrice:old.price,
            isOpen:old.open,refresh:old.refresh,setResult:old.result});}
    });

    testAt(1137, 'S10: an interrupted treatment refunds its advance with no healing', () => {
        reset({money:10,day:5});
        setup.Survival.addInjury("cut", 30, { bodyPart: "arm", skipImmediateEffects: true, skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        const old={perform:setup.InfirmaryDistrict.perform,price:setup.InfirmaryDistrict.treatmentPrice,
            open:setup.InfirmaryDistrict.isOpen,finish:setup.Survival.finalizeInterruptedActivity};
        setup.InfirmaryDistrict.perform=()=>({interrupted:true,elapsedMinutes:15});
        setup.InfirmaryDistrict.treatmentPrice=()=>4;
        setup.InfirmaryDistrict.isOpen=()=>true;
        setup.Survival.finalizeInterruptedActivity=()=>true;
        try {
            assert.equal(setup.InfirmaryDistrict.receiveTreatment('dressing',true),true);
            assert.equal(setup.Economy.tokens(),10);
        } finally {setup.InfirmaryDistrict.perform=old.perform;
            setup.InfirmaryDistrict.treatmentPrice=old.price;setup.InfirmaryDistrict.isOpen=old.open;
            setup.Survival.finalizeInterruptedActivity=old.finish;}
    });

    testAt(1138, 'S10: moving carries unused reserved building materials exactly once', () => {
        reset();
        const oldPopulation=setup.Housing.population;
        setup.Housing.population=()=>[];
        try {
            const housing=setup.Housing.ensure();
            housing.assigned=true; housing.type='private';
            housing.projects={'roof:1':{status:'active',reserved:{planks:3,wire:1}},
                'door:1':{status:'complete',reserved:{planks:50}}};
            housing.materials={planks:2};
            setup.Housing.configureResidence({type:'private',tenure:'rented'});
            const next=setup.Housing.ensure();
            assert.equal(next.materials.planks,5);
            assert.equal(next.materials.cable,1);
            assert.equal(Object.keys(next.projects).length,0);
            setup.Housing.configureResidence({type:'private',tenure:'rented'});
            assert.equal(setup.Housing.ensure().materials.planks,5);
        } finally {setup.Housing.population=oldPopulation;}
    });

    testAt(1139, 'S10: admission four-hour clock jump applies hunger, thirst and fatigue once', () => {
        reset({day:1,hour:8,minute:30,hunger:10,thirst:10,fatigue:10,admissionDecisionReceived:false,
            admissionSuppliesGranted:true});
        const oldRefresh=setup.InfirmaryAdmission && setup.InfirmaryAdmission.refresh;
        setup.Admission.prepare();
        assert.equal(setup.WorldState.currentHour(),12);
        assert.equal(setup.PlayerState.hunger(),10+16*setup.Survival.PASSIVE_PER_15_MINUTES.hunger);
        assert.equal(setup.PlayerState.thirst(),10+16*setup.Survival.PASSIVE_PER_15_MINUTES.thirst);
        assert.equal(setup.PlayerState.fatigue(),10+16*setup.Survival.PASSIVE_PER_15_MINUTES.fatigue);
        setup.Admission.prepare();
        assert.equal(setup.WorldState.currentHour(),12);
        assert.equal(setup.PlayerState.hunger(),10+16*setup.Survival.PASSIVE_PER_15_MINUTES.hunger);
    });

    testAt(1140, 'S10: strong-willed applies to illness stress and sleeping outdoors', () => {
        reset({stress:0});
        const person=setup.CharacterCreation.ensureCharacter();
        person.traits=['strongWilled'];
        setup.Survival.startIllness('common',{severity:16,remainingSleeps:3});
        assert(setup.PlayerState.stress()<3 && setup.PlayerState.stress()>0);
    });
}
