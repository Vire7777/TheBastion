/* v0.2.085: player-facing odds must match the real casino payout rules;
 * insect pit texts must be grammatical and safe on language switches. */
export function registerBalancePolish085Tests(h) {
    const { testAt, assert, setup, State, context, reset, flattenDom, fs, SRC } = h;
    const T = (index, title, fn) => testAt(6990 + index, `v085 ${title}`, fn);
    const house = setup.UpperDistrict;
    T(1, 'risk explanation enumerates actual payouts on every legal combination', () => {
        const originalSkill = setup.InteractionResolution.playerSkill;
        const originalDifficulty = context.settings.soupirDifficulty;
        try {
            for (const difficulty of ['easy','medium','hard','impossible']) {
                context.settings.soupirDifficulty = difficulty;
                for (const skill of [0,1,2,3,4,5,6]) {
                    setup.InteractionResolution.playerSkill = () => skill;
                    for (const fatigue of [0,85]) {
                        reset({day:12,hour:20,money:1000,fatigue,stress:0,hunger:0,thirst:0});
                        for (const game of ['ashBones','ledgerCards']) {
                            for (const stake of [5,10,20,40]) {
                                const risk = house.gamingRisk(game,stake);
                                const odds = house.gamingOdds(game);
                                let sum = 0;
                                for (let roll=1;roll<=100;roll++) {
                                    const outcome = house.gamingOutcome(game,roll,odds);
                                    sum += house.gamingPayout(game,outcome,stake)-stake;
                                }
                                assert.equal(risk.jackpot+risk.win+risk.push+risk.loss,100);
                                assert(Math.abs(risk.averageNet-sum/100)<1e-9,`${difficulty}/${skill}/${fatigue}/${game}/${stake}`);
                                assert.equal(risk.expectedLoss,-risk.averageNet);
                            }
                        }
                    }
                }
            }
            assert.equal(house.gamingRisk('unknown',5),null);
            assert.equal(house.gamingRisk('ledgerCards',0),null);
        } finally {
            setup.InteractionResolution.playerSkill = originalSkill;
            context.settings.soupirDifficulty = originalDifficulty;
        }
    });
    T(2, 'small card stakes are shown at their real rounded expected loss', () => {
        const original = setup.InteractionResolution.playerSkill;
        const difficulty = context.settings.soupirDifficulty;
        try {
            reset({day:10,hour:20,money:100,fatigue:0,hunger:0,thirst:0,stress:0});
            context.settings.soupirDifficulty = 'hard';
            setup.InteractionResolution.playerSkill = () => 3;
            const small = house.gamingRisk('ledgerCards',5);
            const large = house.gamingRisk('ledgerCards',20);
            assert(small.expectedLoss/5 > large.expectedLoss/20, 'rounding disadvantage must be honestly disclosed');
            const chance = house.gamingRisk('ashBones',5);
            assert.equal(chance.jackpot,4);
            assert.equal(chance.win,38);
            assert.equal(chance.loss,58);
        } finally { setup.InteractionResolution.playerSkill=original; context.settings.soupirDifficulty=difficulty; }
    });
    T(3, 'casino no longer displays exact odds; each game instead shows a pressentiment', () => {
        reset({day:12,hour:20,money:100,locationId:13,upperDistrict:{temporaryAccess:{source:'invitation',expiresAt:999999}}});
        const host=context.document.createElement('div');
        house.renderGamingPanel(host);
        const elements=flattenDom(host);
        assert.equal(elements.filter(n=>n.tagName==='DETAILS' && n.className==='upper-gaming-odds').length,0);
        const feelings=elements.filter(n=>String(n.className||'').includes('upper-gaming-feeling'));
        assert.equal(feelings.length,2,'one intuition row per available game');
        assert(feelings.every(n=>!n.textContent.includes('%')),'never reveal odds as percentages');
    });
    T(4, 'four translations share all exact odds placeholders', () => {
        for (const language of ['en','fr','es','hu']) {
            const texts=setup.translations[language];
            for(const key of ['upper.gaming.odds.toggle','upper.gaming.odds.details','upper.gaming.odds.note']) {
                assert(texts[key]?.length>15,`${language}: ${key}`);
            }
            for(const variable of ['stake','jackpot','win','push','loss','expectedLoss'])
                assert(texts['upper.gaming.odds.details'].includes(`{${variable}}`),`${language}: ${variable}`);
        }
    });
    T(5, 'fighter names are gender-neutral in all four languages', () => {
        const original=context.settings.soupirLanguage;
        try {
            for(const [label, language] of [['English','en'],['Français','fr'],['Español','es'],['Magyar','hu']]) {
                setup.setLanguage(label);
                const name=setup.InsectWorks.fighterLabel({nameId:'ashJaw',typeId:'ironHornet'});
                assert(name.includes(' — '),`${language} fighter label: ${name}`);
                assert(!/\b(a|un|una|egy)\s+iron\b/i.test(name),name);
                const one=setup.InsectWorks.stakeText(1);
                const two=setup.InsectWorks.stakeText(2);
                assert(!/1 (tokens|jetons|fichas)\b/i.test(one),one);
                assert(two.includes('2 '));
            }
        } finally {context.settings.soupirLanguage=original;}
    });
    T(6, 'persisted pit results keep numeric variables for language changes', () => {
        const original=context.settings.soupirLanguage;
        try {
            setup.setLanguage('English');
            const key='insect.result.pit.lose';
            const entry={winner:setup.InsectWorks.fighterLabel({nameId:'ashJaw',typeId:'ironHornet'}),stake:1};
            const en=setup.t(key,entry);
            setup.setLanguage('Français');
            const fr=setup.t(key,entry);
            assert(!en.includes('tokens'));
            assert(!fr.includes('jetons'));
            assert(en.includes('1') && fr.includes('1'));
            assert(!en.includes('{stake}') && !fr.includes('{stake}'));
        } finally { context.settings.soupirLanguage=original; }
    });
    T(7, 'browser medical assertion is rate-agnostic rather than fixed at 35', () => {
        const smoke=fs.readFileSync(`${SRC}/tests/browser-smoke-isolated.mjs`,'utf8');
        assert(!smoke.includes('debtInfo.debtBefore !== 35'));
        assert(smoke.includes('debtInfo.debtAfter !== debtInfo.debtBefore - 5'));
    });
}
