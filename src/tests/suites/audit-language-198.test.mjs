/* Audit E3 / L1 / L5 / L7. The passage is never evaluated to change language. */
export function registerAuditLanguage198Tests(h) {
    const { testAt, assert, setup, State, context, runtime, reset } = h;
    const cases = {
        missingTools: ['apprentice', 'porter', 'fence'],
        phantomRations: ['clerk', 'porter', 'families'],
        emptyBed: ['fled', 'murdered', 'expedition'],
        cutPipes: ['maintenanceChief', 'sabotage', 'accident'],
        ashCistern: ['storekeeper', 'contamination', 'unknown'],
        openedDispatch: ['courier', 'clerk', 'adviser'],
        missingMedicine: ['orderly', 'patient', 'dealer']
    };

    testAt(960, 'audit L1: all 21 Council conclusions have meaningful Spanish and Hungarian labels', () => {
        let count = 0;
        for (const [name, options] of Object.entries(cases)) for (const option of options) {
            const key = `council.investigator.case.${name}.resolution.${option}`;
            for (const language of ['es', 'hu']) {
                const label = setup.translations[language][key];
                assert.equal(typeof label, 'string', `${language} ${key}`);
                assert(label.length >= 25, `${language} label not a generic token: ${key}`);
                assert(!/Registrar la conclusi[oó]n:|A k[oö]vetkeztet[eé]s r[oö]gz[ií]t[eé]se:/i.test(label), `placeholder in ${key}`);
                assert(!label.includes(`${option}.`), `internal identifier leaked from ${key}`);
            }
            count++;
        }
        assert.equal(count, 21);
    });

    testAt(961, 'audit L5/L7: supervisor requirements and late career trial translated in all languages', () => {
        for (const language of ['en', 'fr', 'es', 'hu']) {
            assert(setup.translations[language]['insect.result.tooLate']?.length > 35);
            const label = setup.translations[language]['central.requirement.trust'];
            assert(label.includes('{value}'));
            if (language === 'es' || language === 'hu') assert(!label.startsWith('Supervisor trust'), label);
        }
    });

    testAt(962, 'audit E3: changing language does not replay a mutating prologue passage', () => {
        reset({guardAttitude:-2, stress:37});
        State.passage = 'QuarantineDemandRelease';
        const before = { ...State.variables };
        const calls = runtime.engineCalls.length;
        const previous = context.settings.soupirLanguage;
        try {
            setup.setLanguage('Español');
            setup.setLanguage('Magyar');
            assert.equal(setup.getLanguage(), 'hu');
            assert.equal(State.passage, 'QuarantineDemandRelease');
            assert.equal(State.variables.guardAttitude, before.guardAttitude);
            assert.equal(State.variables.stress, before.stress);
            assert.equal(runtime.engineCalls.length, calls, 'no navigation or re-execution');
        } finally { context.settings.soupirLanguage = previous; }
    });

    testAt(963, 'audit E3: translated wiki text refreshes in place, preserving the original DOM node', () => {
        reset();
        const previous = context.settings.soupirLanguage;
        const originalAll = context.document.querySelectorAll;
        const originalWikifier = context.Wikifier;
        const nodes = [];
        const node = context.document.createElement('span');
        node.dataset.soupirI18nKey = 'intro.subtitle';
        node.dataset.soupirI18nKind = 'wiki';
        node.soupirI18nVariables = {};
        node.replaceChildren = () => { node.textContent = ''; };
        nodes.push(node);
        try {
            context.Wikifier = function(destination, source) { destination.textContent = source; };
            context.document.querySelectorAll = selector => selector === '[data-soupir-i18n-key]' ? nodes : [];
            setup.setLanguage('Français');
            assert.equal(node.textContent, setup.translations.fr['intro.subtitle']);
            setup.setLanguage('Español');
            assert.equal(node.textContent, setup.translations.es['intro.subtitle']);
            assert.strictEqual(nodes[0], node, 'the translated DOM node must not be replaced');
        } finally {
            context.document.querySelectorAll = originalAll;
            context.Wikifier = originalWikifier;
            context.settings.soupirLanguage = previous;
        }
    });

    testAt(964, 'audit E3: link labels update without destroying navigation event handlers', () => {
        reset();
        const previous = context.settings.soupirLanguage;
        const originalAll = context.document.querySelectorAll;
        const anchor = context.document.createElement('a');
        anchor.dataset.soupirI18nKey = 'quarantine.callGuard';
        anchor.dataset.soupirI18nKind = 'link';
        const handler = () => 42;
        anchor.onclick = handler;
        try {
            context.document.querySelectorAll = selector => selector === '[data-soupir-i18n-key]' ? [anchor] : [];
            setup.setLanguage('Español');
            assert.equal(anchor.textContent, setup.translations.es['quarantine.callGuard']);
            assert.strictEqual(anchor.onclick, handler);
        } finally {
            context.document.querySelectorAll = originalAll;
            context.settings.soupirLanguage = previous;
        }
    });

    testAt(965, 'audit E3: changing languages cannot consume a SugarCube history moment', () => {
        reset({ day: 4, hour: 19, minute: 10, money: 13 });
        const before = JSON.stringify(State.variables);
        const previous = context.settings.soupirLanguage;
        const previousPassage = State.passage;
        const calls = runtime.engineCalls.length;
        try {
            for (const name of ['English', 'Français', 'Español', 'Magyar', 'English']) setup.setLanguage(name);
            assert.equal(JSON.stringify(State.variables), before);
            assert.equal(State.passage, previousPassage);
            assert.equal(runtime.engineCalls.length, calls);
        } finally { context.settings.soupirLanguage = previous; }
    });
    testAt(966, 'audit E8: SugarCube 2.30 numeric difficulty choices use translated labels', () => {
        reset();
        const previous = context.settings.soupirLanguage;
        const originalQuery = context.document.querySelector;
        const select = { id: 'setting-control-soupirdifficulty', options: [0, 1, 2, 3].map(i => ({value:String(i),textContent:['easy','medium','hard','impossible'][i]})) };
        const label = { textContent: 'Difficulty' };
        const description = { textContent: 'English original description' };
        try {
            context.document.querySelector = selector => {
                if (selector === '#setting-control-soupirdifficulty') return select;
                if (selector === 'label[for="setting-control-soupirdifficulty"]') return label;
                if (selector === '#setting-desc-soupirdifficulty') return description;
                return null;
            };
            context.settings.soupirLanguage = 'Français';
            setup.Difficulty.localizeSettingsDialog();
            assert.deepEqual(select.options.map(option => option.textContent), ['Facile','Moyen','Difficile','Impossible']);
            assert.equal(label.textContent, 'Difficulté');
            assert.equal(description.textContent, setup.Difficulty.COPY.fr.description);
            context.settings.soupirLanguage = 'Magyar';
            setup.Difficulty.localizeSettingsDialog();
            assert.equal(select.options[0].textContent, 'Könnyű');
            assert.equal(select.options[3].textContent, 'Lehetetlen');
        } finally {
            context.document.querySelector = originalQuery;
            context.settings.soupirLanguage = previous;
        }
    });

}
