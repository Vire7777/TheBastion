/* v0.1.217: live district translations without passage replay; DEBUG absent from public builds. */
import { createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime } from '../runtime-fixture.mjs';

export function registerAuditLocalization217Tests(h) {
    const { testAt, assert, setup, State, context, runtime, reset, validation } = h;

    testAt(1160, 'v217: public bundle never exposes the DEBUG setting, even with an old saved preference', () => {
        const publicBundle = createBundle(validation);
        assert.match(publicBundle.slice(0, 600), /setup\.DEVELOPER_TOOLS = false/);
        const sandbox = createRuntime(publicBundle);
        assert.equal(sandbox.settingValues.has('soupirDebug'), false);
        sandbox.context.settings.soupirDebug = true;
        assert.equal(sandbox.setup.Debug.enabled(), false);
        const sidebar = sandbox.context.document.createElement('div');
        sandbox.setup.Debug.renderSidebar(sidebar);
        assert.equal(sidebar.children.length, 0);
        assert.equal(sandbox.setup.Debug.openMenu(), null);
    });

    testAt(1161, 'v217: explicit developer bundle retains the debug console without affecting public builds', () => {
        assert.equal(setup.DEVELOPER_TOOLS, true);
        assert.equal(runtime.settingValues.get('soupirDebug'), false);
        const previous = context.settings.soupirDebug;
        try {
            context.settings.soupirDebug = true;
            assert.equal(setup.Debug.enabled(), true);
        } finally { context.settings.soupirDebug = previous; }
    });

    testAt(1162, 'v217: Central and Lower District text nodes translate live in four languages with stable DOM and State', () => {
        const previous = context.settings.soupirLanguage;
        const oldAll = context.document.querySelectorAll;
        const oldWalker = context.document.createTreeWalker;
        reset({ day: 9, hour: 15, minute: 30, money: 33 });
        const beforeState = JSON.stringify(State.variables);
        const beforeCalls = runtime.engineCalls.length;
        const keys = [ 'central.group.market', 'central.group.market.description',
            'lower.group.district', 'lower.group.district.description', 'lower.action.explore' ];
        const root = {
            querySelectorAll: () => [],
            nodes: keys.map(key => ({ nodeValue: '', parentElement: { closest: () => null } }))
        };
        try {
            context.settings.soupirLanguage = 'English';
            keys.forEach((key, index) => { root.nodes[index].nodeValue = setup.t(key); });
            context.document.querySelectorAll = selector => selector === '#passages, .soupir-modal-backdrop' ? [root] : [];
            context.document.createTreeWalker = () => {
                let index = -1;
                return {
                    get currentNode() { return root.nodes[index]; },
                    nextNode() { index++; return index < root.nodes.length; }
                };
            };
            for (const [name, code] of [['Français','fr'], ['Español','es'], ['Magyar','hu'], ['English','en']]) {
                setup.setLanguage(name);
                keys.forEach((key, index) => assert.equal(root.nodes[index].nodeValue,
                    setup.translations[code][key], `${name} ${key}`));
                assert.equal(JSON.stringify(State.variables), beforeState);
                assert.equal(runtime.engineCalls.length, beforeCalls);
            }
        } finally {
            context.document.querySelectorAll = oldAll;
            if (oldWalker === undefined) delete context.document.createTreeWalker;
            else context.document.createTreeWalker = oldWalker;
            context.settings.soupirLanguage = previous;
        }
    });

    testAt(1163, 'v217: dynamic localized text with parameters and attributes is refreshed in place', () => {
        const previous = context.settings.soupirLanguage;
        const oldAll = context.document.querySelectorAll;
        const oldWalker = context.document.createTreeWalker;
        reset();
        const props = new Map();
        const link = {
            hasAttribute: name => props.has(name),
            getAttribute: name => props.get(name),
            setAttribute: (name, value) => props.set(name, value),
            onclick() { return 1; }
        };
        const root = { nodes: [ {nodeValue: '', parentElement: {closest:()=>null}} ], querySelectorAll: () => [link] };
        const click = link.onclick;
        try {
            context.settings.soupirLanguage = 'English';
            root.nodes[0].nodeValue = setup.t('lower.job.details', { hours: 3, pay: 14 });
            props.set('title', setup.t('lower.group.district.description'));
            context.document.querySelectorAll = s => s === '#passages, .soupir-modal-backdrop' ? [root] : [];
            context.document.createTreeWalker = () => {
                let count=0;
                return { currentNode: root.nodes[0], nextNode:()=>count++ === 0 };
            };
            setup.setLanguage('Magyar');
            assert.equal(root.nodes[0].nodeValue, setup.translations.hu['lower.job.details']
                .replace('{hours}','3').replace('{pay}','14'));
            assert.equal(props.get('title'),setup.translations.hu['lower.group.district.description']);
            assert.strictEqual(link.onclick,click);
            setup.setLanguage('Français');
            assert.equal(props.get('title'),setup.translations.fr['lower.group.district.description']);
        } finally {
            context.document.querySelectorAll = oldAll;
            if (oldWalker === undefined) delete context.document.createTreeWalker;
            else context.document.createTreeWalker = oldWalker;
            context.settings.soupirLanguage = previous;
        }
    });

    testAt(1164, 'v217: unrelated player names and macro-managed strings are not translated', () => {
        const previous = context.settings.soupirLanguage;
        const oldAll = context.document.querySelectorAll;
        const oldWalker = context.document.createTreeWalker;
        const root = { nodes: [
            {nodeValue:'Lucien',parentElement:{closest:()=>null}},
            {nodeValue:'Market',parentElement:{closest:()=>({dataset:{soupirI18nKey:'foo'}})}}
        ], querySelectorAll: () => [] };
        try {
            context.settings.soupirLanguage = 'English';
            context.document.querySelectorAll = s => s === '#passages, .soupir-modal-backdrop' ? [root] : [];
            context.document.createTreeWalker = () => {
                let n=-1;
                return { get currentNode() { return root.nodes[n]; },nextNode() { n++;return n<root.nodes.length; } };
            };
            setup.setLanguage('Français');
            assert.equal(root.nodes[0].nodeValue,'Lucien');
            assert.equal(root.nodes[1].nodeValue,'Market');
        } finally {
            context.document.querySelectorAll = oldAll;
            if (oldWalker === undefined) delete context.document.createTreeWalker;
            else context.document.createTreeWalker = oldWalker;
            context.settings.soupirLanguage = previous;
        }
    });
}
