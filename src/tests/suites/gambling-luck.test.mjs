/* v0.2.086: Lucky trait applies to real stake payouts and policies. */
export function registerGamblingLuck086Tests(h) {
    const { testAt, assert, setup, reset, context, flattenDom } = h;
    const T=(id,title,fn)=>testAt(7800+id,`v086 ${title}`,fn);
    const L=setup.GamingLuck, U=setup.UpperDistrict, G=setup.GamingManagement;
    const prep=(lucky,policy='balanced')=>{
        reset({day:12,hour:20,money:1000,locationId:13,fatigue:0,stress:0,hunger:0,thirst:0,
            upperDistrict:{temporaryAccess:{source:'invitation',expiresAt:999999}}});
        setup.CharacterCreation.ensureCharacter().traits=lucky?['lucky']:[];
        G.state().policy=policy;
    };
    const net=(odds,game,bet)=>L.expectedNet(odds,bet,(outcome,amount)=>U.gamingPayout(game,outcome,amount));
    const policyRanks=['cautious','balanced','aggressive'];
    T(1,'trait is selectable, priced, mechanically registered and localized',()=>{
        const trait=setup.CharacterCreation.data.traits.find(t=>t.id==='lucky');
        assert(trait && trait.cost===5 && !trait.acquiredOnly);
        assert(setup.TraitEffects.definition('lucky').systems.includes('gambling'));
        assert.equal(setup.TraitEffects.coverage().missing.length,0);
        for(const lang of ['en','fr','es','hu']){
            const t=setup.translations[lang];
            for(const key of ['trait.lucky.name','trait.lucky.description','gambling086.casinoNote','gambling086.pitNote'])
                assert(t[key]?.length>0,`${lang} missing ${key}`);
        }
    });
    T(2,'no trait preserves all original odds and roulette payouts',()=>{
        prep(false);
        assert.equal(JSON.stringify(U.gamingOdds('ashBones',5)),JSON.stringify({jackpot:4,win:38,push:0}));
        assert.equal(JSON.stringify(G.rouletteOddsFor(5)),JSON.stringify({jackpot:2,win:42,push:0}));
        assert.equal(G.roulettePayout(5,1),40);
        assert.equal(G.roulettePayout(5,3),7);
        assert.equal(G.roulettePayout(5,45),0);
        assert.equal(L.pitRescueChance({left:{rating:4},right:{rating:4},leftOdds:1.8,rightOdds:1.8,riggedSide:null},'left',5,0),0);
    });
    T(3,'all game stakes and management policies remain loss making in expectation',()=>{
        const original=setup.InteractionResolution.playerSkill;
        const level=context.settings.soupirDifficulty;
        try{
            for(const policy of policyRanks) for(const difficulty of ['easy','medium','hard','impossible']){
                context.settings.soupirDifficulty=difficulty;
                for(const mastery of [0,3,6]) for(const fatigue of [0,85]){
                    prep(false,policy);setup.InteractionResolution.playerSkill=()=>mastery;
                    setup.PlayerState.setFatigue(fatigue);
                    const baseline={};
                    for(const game of ['ashBones','ledgerCards']) for(const bet of [5,10,20,40])
                        baseline[game+bet]=net(U.gamingOdds(game,bet),game,bet);
                    setup.CharacterCreation.ensureCharacter().traits=['lucky'];
                    for(const game of ['ashBones','ledgerCards']) for(const bet of [5,10,20,40]){
                        const odds=U.gamingOdds(game,bet);
                        const n=net(odds,game,bet);
                        assert(n < 0,`${policy}:${difficulty}:${mastery}:${fatigue}:${game}:${bet}: ${n}`);
                        assert(n>=baseline[game+bet]-1e-9,`${game}: trait worsened original result`);
                        assert(n/bet<=-L.targetEdge('casino')+1e-8 || Math.abs(n-baseline[game+bet])<1e-8,
                            `${game}: exceeded permitted advantage`);
                    }
                }
            }
        }finally{setup.InteractionResolution.playerSkill=original;context.settings.soupirDifficulty=level;}
    });
    T(4,'cautious houses offer more favorable odds than aggressive managers',()=>{
        prep(true);
        const casinos=[];
        for(const policy of policyRanks){ G.state().policy=policy;casinos.push(U.gamingRisk('ashBones',5).averageNet); }
        assert(casinos[0]>=casinos[1]-1e-8&&casinos[1]>=casinos[2]-1e-8,JSON.stringify(casinos));
        assert(casinos[0]/5>=-0.06 && casinos[0]<0);
    });
    T(5,'roulette remains loss making for every stake and house policy',()=>{
        for(const policy of policyRanks){
            prep(false,policy);
            const base={};
            for(const amount of [5,10,20,40]) base[amount]=L.expectedNet(G.rouletteOddsFor(amount),amount,
                (outcome,stake)=>Math.floor(stake*(G.rouletteReturns[outcome]||0)));
            setup.CharacterCreation.ensureCharacter().traits=['lucky'];
            for(const amount of [5,10,20,40]){
                const odds=G.rouletteOddsFor(amount);
                const n=L.expectedNet(odds,amount,(outcome,stake)=>Math.floor(stake*(G.rouletteReturns[outcome]||0)));
                assert(n<0 && n>=base[amount]-1e-9,`${policy} ${amount}: ${n}`);
                assert(n/amount <= -L.targetEdge('casino')+1e-8);
                assert.equal(G.roulettePayout(amount,1),amount*8);
                assert.equal(G.roulettePayout(amount,odds.jackpot+1),Math.floor(amount*1.5));
            }
        }
    });
    T(6,'pit estimates both fighters and fair tie without disclosing fix',()=>{
        const b={left:{rating:9},right:{rating:9},leftOdds:1.8,rightOdds:1.8,riggedSide:null};
        assert(Math.abs(L.pitChance(b,'left',0)-0.5)<1e-9);
        assert(Math.abs(L.pitChance(b,'right',0)-0.5)<1e-9);
        b.riggedSide='right';
        assert(L.pitChance(b,'left',0)<0.5);
        assert(L.pitChance(b,'right',0)>0.5);
    });
    T(7,'pit luck offers bounded improved chances without generating positive value',()=>{
        prep(true);
        const policyMap={discreet:'cautious',balanced:'balanced',spectacle:'aggressive'};
        const example={left:{rating:8},right:{rating:8},leftOdds:1.8,rightOdds:1.8,riggedSide:null};
        let last=1;
        for(const policy of Object.keys(policyMap)){
            setup.UnderworldPitManagement.state().policy=policy;
            const p0=L.pitChance(example,'left',0);
            const bonus=L.pitRescueChance(example,'left',5,0);
            const final=p0+(1-p0)*bonus;
            assert(bonus>=0&&bonus<=0.35,`${policy}: rescue ${bonus}`);
            assert(final>=p0 && final<1,`${policy}: ${final}`);
            assert(final*9<=5*(1-L.targetEdge('pit'))+1e-8,`${policy}: favorable expected value`);
            assert(bonus<=last+1e-8,`${policy}: policy did not reduce assistance`);
            last=bonus;
        }
    });
    T(8,'pit above-fair starting bets are never further boosted',()=>{
        prep(true);
        const clear={left:{rating:12},right:{rating:5},leftOdds:1.55,rightOdds:2.35,riggedSide:null};
        assert.equal(L.pitRescueChance(clear,'left',5,0),0);
    });
    T(10,'actual pit bet may flip a lost tie while preserving real stake settlement',()=>{
        prep(true);
        setup.WorldState.setClock(2,19,0);
        setup.WorldState.setLocationId(5);
        const W=setup.InsectWorks, level=context.settings.soupirDifficulty;
        // Calibrated at Difficile: the scripted dice give the same bout there.
        context.settings.soupirDifficulty='hard';
        setup.NPC.ensurePopulation();
        W.ensure();
        const original={ensureBout:W.ensureBout,pitOpen:W.pitOpen,perform:W.perform,
            refreshPit:W.refreshPit,acceptStake:setup.UnderworldInsectPit.acceptStake,
            randomInt:setup.Utils.randomInt,pick:setup.Utils.pick,rngInt:setup.RNG.int};
        const bout={id:1,sessionDay:2,left:{rating:8,nameId:'ashJaw',typeId:'ironHornet'},
            right:{rating:8,nameId:'ashJaw',typeId:'ironHornet'},leftOdds:1.8,rightOdds:1.8,
            riggedSide:null,winner:null};
        try{
            W.ensureBout=()=>bout;
            W.pitOpen=()=>true;
            W.perform=()=>({interrupted:false});
            W.refreshPit=()=>true;
            setup.UnderworldInsectPit.acceptStake=()=>false;
            let dice=0;
            setup.Utils.randomInt=(minimum,maximum)=> { dice+=1; return dice%2?minimum:maximum; };
            setup.RNG.int=(a,b,stream)=>stream==='pit-lucky-086'?1:original.rngInt(a,b,stream);
            const before=setup.Economy.tokens();
            assert.equal(W.placeBet('left',5),true);
            assert.equal(bout.winner,'left');
            assert.equal(setup.Economy.tokens(),before+4);
            assert.equal(W.ensure().pit.lastBet.promised,9);
            assert.equal(W.ensure().pit.bouts,1);
        }finally{context.settings.soupirDifficulty=level;
            W.ensureBout=original.ensureBout;W.pitOpen=original.pitOpen;W.perform=original.perform;
            W.refreshPit=original.refreshPit;setup.UnderworldInsectPit.acceptStake=original.acceptStake;
            setup.Utils.randomInt=original.randomInt;setup.Utils.pick=original.pick;setup.RNG.int=original.rngInt;
        }
    });
    T(11,'pit luck never creates positive expected value from a losing quote',()=>{
        prep(true);
        for(const policy of ['discreet','balanced','spectacle']){
            setup.UnderworldPitManagement.state().policy=policy;
            for(const delta of [-9,-6,-3,0,3,6,9]) for(const fixing of [null,'left','right'])
            for(const side of ['left','right'])for(const stake of [1,2,3,5,8]){
                const bout={left:{rating:12+delta},right:{rating:12},
                    leftOdds:delta>=4?1.55:delta<=-4?2.35:1.8,
                    rightOdds:delta<=-4?1.55:delta>=4?2.35:1.8,
                    riggedSide:fixing};
                const p0=L.pitChance(bout,side,0);
                const payout=Math.max(stake,Math.floor(stake*bout[side+'Odds']));
                const extra=L.pitRescueChance(bout,side,stake,0);
                const result=p0+(1-p0)*extra;
                assert(result>=p0-1e-12&&extra<=0.35+1e-12);
                if(p0*payout<stake-1e-7)
                    assert(result*payout<=stake+1e-8,`${policy}/${delta}/${fixing}/${side}/${stake}`);
            }
        }
    });
    T(9,'casino hunch replaces exact percentages and reflects the Lucky trait',()=>{
        prep(true,'cautious');
        const feeling=U.gamingFeeling('ashBones',5);
        assert.equal(feeling.reliable,true);
        const host=context.document.createElement('div');U.renderGamingPanel(host);
        const nodes=flattenDom(host);
        assert(nodes.some(n=>String(n.textContent||'').includes(setup.t('upper.gaming.feeling.label'))));
        assert(nodes.some(n=>String(n.textContent||'').includes(setup.t(feeling.key))));
        assert(!nodes.some(n=>String(n.textContent||'').includes(setup.t('upper.gaming.odds.toggle'))));
    });
}
