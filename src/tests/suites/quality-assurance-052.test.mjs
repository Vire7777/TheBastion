/* v052 contracts: a passed QA gate must reflect the game the player sees. */
import { QA_LANGUAGE_CODES, selectAuditLanguage } from '../qa-language-052.mjs';

export function registerQualityAssurance052Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld, fs, path, SRC } = h;
    let order = 20000;
    const test = (label, fn) => testAt(order++, `v052 quality gate: ${label}`, fn);
    const init = seed => {
        resetExpeditionWorld({ day: 8, hour: 11, minute: 0, locationId: 4,
            rngState: { version: 1, seed: `quality052:${seed}`, counters: {}, persistent: {} } });
    };

    for (const code of QA_LANGUAGE_CODES) {
        test(`strict ${code} matches runtime and visible translation`, () => {
            init(`locale-${code}`);
            const previous = context.settings.soupirLanguage;
            try {
                const selection = selectAuditLanguage(setup, context, code);
                assert.equal(selection.code, code);
                assert.equal(setup.getTranslation(selection.sentinelKey), selection.sentinelText);
                assert.equal(setup.getLanguage(), code);
            } finally { context.settings.soupirLanguage = previous; }
        });
    }
    test('misspelled French audit locale fails instead of silently falling back to English', () => {
        const previous = context.settings.soupirLanguage;
        try {
            assert.throws(() => selectAuditLanguage(setup, context, 'Francais'), /Unsupported QA locale/);
            assert.throws(() => selectAuditLanguage(setup, context, 'xx'), /Unsupported QA locale/);
        } finally { context.settings.soupirLanguage = previous; }
    });
    test('conversation is neither learned nor published during preview or wrong-text display', () => {
        init('preview');
        const person = setup.NPCState.population().find(p => p && p.alive);
        assert(person);
        const reply = setup.EventLedger.prepareConversationResult('qa052', person.id,
            'testimony', { text: 'Je l\'ai vu arriver à la Porte.', chronicle: true });
        assert.equal(setup.EventLedger.ensure().records.length, 0);
        assert.equal(setup.ConversationProviders.observeRendered(person, reply, ''), 0);
        assert.equal(setup.ConversationProviders.observeRendered(person, reply, 'Un texte différent'), 0);
        assert.equal(setup.EventLedger.ensure().records.filter(record => record.source === 'conversation').length, 0);
        assert.equal(Boolean(reply._eventLedgerConversation.observed), false);
    });
    test('real post-render conversation enters EventLedger once, with player knowledge', () => {
        init('commit');
        const person = setup.NPCState.population().find(p => p && p.alive);
        assert(person);
        const reply = setup.EventLedger.prepareConversationResult('qa052', person.id,
            'testimony', { text: 'Il parlait à voix basse au marché.', chronicle: true });
        const first = setup.ConversationProviders.observeRendered(person, reply, reply.text);
        assert(first > 0, 'post-render dispatcher should publish a witnessed result');
        const entries = setup.EventLedger.ensure().records.filter(record => record.source === 'conversation' && record.family === 'qa052');
        assert.equal(entries.length, 1);
        assert.equal(entries[0].perceptions.player.text, reply.text);
        assert.equal(setup.EventLedger.knows(entries[0].id, 'player'), true);
        assert.equal(setup.EventLedger.knows(entries[0].id, `npc:${person.id}`), true);
        assert.equal(setup.ConversationProviders.observeRendered(person, reply, reply.text), 0);
        assert.equal(setup.EventLedger.ensure().records.filter(record => record.source === 'conversation' && record.family === 'qa052').length, 1);
    });
    test('architecture document states the correct 384-entry recent ledger window', () => {
        const contract = fs.readFileSync(path.join(SRC, 'docs/current/EVENT-LEDGER-ARCHITECTURE.md'), 'utf8');
        assert.match(contract, /384 entrées récentes/);
        assert.equal(setup.EventLedger.HISTORY_LIMIT, 384);
        assert.match(contract, /processedPacked/);
        assert.match(contract, /ConversationProviders\.observeRendered/);
    });
    test('the release manifest and benchmark engine agree on v052 identity', () => {
        const version = JSON.parse(fs.readFileSync(path.join(SRC, 'version.json'), 'utf8')).gameVersion;
        const versionAtLeast = (actual, minimum) => {
            const left=String(actual).split('.').map(Number);
            const right=String(minimum).split('.').map(Number);
            for(let index=0;index<3;index++) {
                if((left[index]||0)>(right[index]||0)) return true;
                if((left[index]||0)<(right[index]||0)) return false;
            }
            return true;
        };
        assert(versionAtLeast(version, '0.2.52'), 'v052 QA contract must stay enforced');
        assert.equal(setup.GAME_VERSION, version);
        const producer = fs.readFileSync(path.join(SRC, 'javascript/40-world/11-world-conversation-ui.js'), 'utf8');
        const consumer = fs.readFileSync(path.join(SRC, 'javascript/10-core/16-conversation-providers.js'), 'utf8');
        assert.match(producer, /ConversationProviders\.observeRendered\s*\(/);
        assert.match(consumer, /EventLedger\.observeConversationResult\s*\(/);
    });
}
