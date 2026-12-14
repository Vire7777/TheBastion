/* v0.3.16: actionable disabled controls, translated reasons, historical-contract repairs. */
export function registerFeedbackAndLegacy316Tests(h) {
    const {testAt, assert, setup, fs, path, SRC} = h;
    const read = file => fs.readFileSync(path.join(SRC, 'javascript', file),'utf8');
    testAt(490316, 'v316: art market and council disabled actions explain their cause', () => {
        const art=read('45-central-square/66-art-ui.js');
        const market=read('45-central-square/61-central-square-interface-commerce.js');
        const council=read('83-council-house/60-council-house-interface.js');
        const voting=read('83-council-house/72-council-mandate.js');
        const casino=read('82-upper-district/60-upper-district-interface.js');
        assert(art.includes('disabledReason: disabled ? reason : ""'));
        assert(art.includes('A.craftBlockedReason'));
        assert(art.includes('art316.reason.bagFull'));
        assert(art.includes('art316.reason.dealerPoor'));
        assert(market.includes('central316.reason.out'));
        assert(market.includes('central316.reason.credit'));
        assert(council.includes('council316.reason.permit'));
        assert(council.includes('council316.reason.sanction'));
        assert(voting.includes('council316.reason.vote'));
        assert(voting.includes('council316.reason.proposal'));
        assert(casino.includes('upper135.needTokens'));
    });
    testAt(490317, 'v316: all new explanatory messages exist in four languages', () => {
        for (const lang of ['fr','en','es','hu']) {
            const table=setup.translations[lang];
            for (const key of ['bagFull','reserveFull','tokens','parts','maxWorks','storage','excluded','dealerFull','dealerPoor','unavailable'])
                assert(typeof table[`art316.reason.${key}`] === 'string' && table[`art316.reason.${key}`].length >= 12, `${lang}/art316.reason.${key}`);
            for (const key of ['out','closed','poor','full','credit'])
                assert(typeof table[`central316.reason.${key}`] === 'string' && table[`central316.reason.${key}`].length >= 12, `${lang}/central316.reason.${key}`);
            for (const key of ['permit','sanction','vote','proposal'])
                assert(typeof table[`council316.reason.${key}`] === 'string' && table[`council316.reason.${key}`].length >= 12, `${lang}/council316.reason.${key}`);
        }
    });
    testAt(490318, 'v316: atelier interrogation label matches 30-minute action in Hungarian', () => {
        const text=read('45-central-square/74-art-studio-incidents-copy-hu.js');
        assert(!text.includes('(20 perc)'));
        assert(text.includes('Magyarázatot kérni a művésztől (30 perc)'));
        assert(text.includes('Kérdezni őt: {name} (30 perc)'));
    });
    testAt(490319, 'v316: debt-scene speaker placeholders are consistent in all locales', () => {
        const key='arc.smallDebt.shark.result.fight_win';
        const vars = lang => [...setup.translations[lang][key].matchAll(/\{([a-zA-Z]+)\}/g)].map(x=>x[1]);
        for (const lang of ['fr','en','es','hu'])
            assert.deepEqual(vars(lang), ['name','name'], `${lang} must name the same speaker twice`);
    });
}
