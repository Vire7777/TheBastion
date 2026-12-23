/* v044: full utterances, grounded voices, reversible language switches.
 * No stylistic test claims that a native editor has reviewed the corpus.
 */
import fs from "node:fs";
const corpus = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.2.044/dialogue-corpus.json", import.meta.url), "utf8"));
const v104Overrides = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.2.104/dialogue-overrides.json", import.meta.url), "utf8"));
// v0.2.128 style pass: reviewed, enumerated rewrites of snapshot keys (see reference/editorial/v0.2.128-style/README.md).
const styleOverrides = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.2.128-style/dialogue-overrides.json", import.meta.url), "utf8"));
// v152 retains the exact historical snapshots except for explicitly reviewed,
// localized revisions recorded in the campaign's before/after ledger.
const v317Overrides = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.3.17/dialogue-overrides-044.json", import.meta.url), "utf8"));
// v0.4.0: residents address the player with "tu" (officials keep "vous").
const v040Overrides = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.4.0/dialogue-overrides-044.json", import.meta.url), "utf8"));
// v0.4.0: some endings became in-scene answers (result.* -> answer.*).
const v040Renamed = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.4.0/renamed-keys.json", import.meta.url), "utf8"));
const v152Editorial = JSON.parse(fs.readFileSync(new URL("../../reference/editorial/v0.2.152/AVANT_APRES.json", import.meta.url), "utf8"));
const v152Revisions = Object.fromEntries(Object.entries(v152Editorial.entries)
    .filter(([key]) => key in corpus.keyed)
    .map(([key, row]) => [key, Object.fromEntries(Object.entries(row).filter(([, pair]) => pair.before !== pair.after))])
    .filter(([, row]) => Object.keys(row).length));
export function registerHumanVoices044Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld } = h;
    let order = 16600;
    const test = (name, fn) => testAt(order++, `v044 human voices: ${name}`, fn);
    const languages = { fr: "Fran\u00e7ais", en: "English", es: "Espa\u00f1ol", hu: "Magyar" };
    const tokens = text => [...String(text).matchAll(/\{([A-Za-z][A-Za-z0-9]*)\}/g)].map(m => m[1]).sort().join(",");
    const language = (lang, fn) => {
        const old = context.settings.soupirLanguage;
        try { context.settings.soupirLanguage = languages[lang]; return fn(); }
        finally { context.settings.soupirLanguage = old; }
    };
    const person = (overrides = {}) => ({
        id: "voice044-stable", age: 35, firstName: "Test", lastName: "Resident", alive: true,
        personality: { sociability: 50, empathy: 50, suspicion: 50, courage: 50, discipline: 50, aggression: 50 },
        traits: [], state: { mood: "calm", activity: "resting", currentLocation: 4 },
        playerRelation: { trust: 0, affinity: 0 }, ...overrides
    });
    const scene = () => {
        resetExpeditionWorld({ day: 3, hour: 12, minute: 0, locationId: 4 });
        return setup.NPCState.population().find(p => Number(p.age) >= 18 && p.alive !== false);
    };
    const counts = (p, n = 2400) => {
        const tags = ["plain", "reserved", "warm", "dry", "direct", "anxious"];
        const result = Object.fromEntries(tags.map(t => [t, 0]));
        for (let i = 0; i < n; i++) result[tags[setup.NPC.voiceLineIndex(p, tags, tags, "distribution", `moment-${i}`, 1)]]++;
        return result;
    };
    // v046 French typography uses guillemets; historical v044 corpus keeps
    // the original straight quotation marks for audit provenance.
    const normalizeFrenchQuotes=(value,lang)=>lang==='fr'?String(value).replace(/[«»]/g,'"'):value;
    test("authored corpus has 20 daily and 66 social outcomes in four languages", () => {
        assert.equal(Object.keys(corpus.daily).length, 20);
        assert.equal(Object.keys(corpus.social).length, 66);
        assert.equal(Object.keys(corpus.keyed).length, 234);
        for (const [kind, bank] of [["daily", corpus.daily], ["social", corpus.social]]) {
            for (const [group, rows] of Object.entries(bank)) {
                assert.equal(rows.length, kind === "daily" ? 20 : rows.length);
                assert(rows.length >= 4);
                for (const lang of Object.keys(languages)) {
                    const runtime = kind === "daily" ? setup.NPC.CONVERSATION_LINES[lang] : setup.SocialActions.LINES[lang];
                    // Later voice passes deliberately rewrote tone and punctuation.
                    // Keep the authored entry count and the actual runtime
                    // breadth rather than freeze old v044 lines byte-for-byte.
                    assert.equal(runtime[group].length,rows.length,`${lang}/${group}: count`);
                    for (const line of runtime[group]) {
                        assert(typeof line==='string' && line.length>=3,`${lang}/${group}: empty`);
                        assert(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]/u.test(line),`${lang}/${group}: corrupt unicode`);
                    }
                    assert.equal(new Set(runtime[group]).size, runtime[group].length, `duplicate ${lang}/${group}`);
                }
            }
        }
    });
    test("the 936 authored v044 keys remain verifiable, with explicit localized v104, v128 and v152 edits", () => {
        assert.equal(Object.keys(v104Overrides).length,7,'every v104 rewrite must remain a reviewed and enumerated exception');
        assert.equal(v152Editorial.base_version, '0.2.151');
        assert.equal(v152Editorial.target_version, '0.2.152');
        assert.equal(Object.keys(v152Revisions).length,16,'only the 16 reviewed v152 corpus keys may override historical snapshots');
        assert.equal(Object.values(v152Revisions).reduce((sum,row)=>sum+Object.keys(row).length,0),47,'all 47 reviewed localized revisions remain enumerated');
        for (const [key, row] of Object.entries(corpus.keyed)) for (const lang of Object.keys(languages)) {
            const expected=v040Overrides[key]?.[lang] ?? v317Overrides[key]?.[lang] ?? v152Revisions[key]?.[lang]?.after ?? styleOverrides[key]?.[lang] ?? v104Overrides[key]?.[lang] ?? row[lang];
            assert.equal(normalizeFrenchQuotes(setup.translations[lang][v040Renamed[key]||key],lang),normalizeFrenchQuotes(expected,lang),`${lang}/${key}`);
        }
        for (const [key,row] of Object.entries(v152Revisions)) {
            assert(key in corpus.keyed,`untracked v152 revision ${key}`);
            for (const [lang,pair] of Object.entries(row)) {
                assert(lang in languages && typeof pair.before==='string' && typeof pair.after==='string' && pair.after.trim().length>0);
                const prior=styleOverrides[key]?.[lang] ?? v104Overrides[key]?.[lang] ?? corpus.keyed[key][lang];
                assert.equal(normalizeFrenchQuotes(pair.before,lang),normalizeFrenchQuotes(prior,lang),`${lang}/${key}: v152 must follow the historical snapshot`);
                assert.notEqual(pair.before,pair.after,`${lang}/${key}: unchanged text is not an override`);
                assert.equal(tokens(pair.before),tokens(pair.after),`${lang}/${key}: v152 placeholder change`);
            }
        }
        for (const [key,row] of Object.entries(v104Overrides)) {
            assert(key in corpus.keyed,`untracked revision ${key}`);
            for (const [lang,value] of Object.entries(row)) {
                assert(lang in languages && typeof value==='string' && value.length>12);
                assert.notEqual(value,corpus.keyed[key][lang]);
            }
        }
    });
    test("the authored corpus preserves placeholders across all translations", () => {
        const rows = [...Object.values(corpus.daily).flat(), ...Object.values(corpus.social).flat(), ...Object.values(corpus.keyed)];
        for (const row of rows) for (const lang of Object.keys(languages)) {
            // The pre-existing French anonymous appearance template alone uses
            // an explicit article; other locale grammars do not need it.
            const sameGrammar = lang === "fr" && row === corpus.keyed["npc.description.unknown"]
                ? row[lang].replace("{article}", "") : row[lang];
            assert.equal(tokens(sameGrammar), tokens(row.en), `${lang}: ${row[lang]}`);
            assert(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]/u.test(row[lang]));
        }
    });
    test("voice metadata is aligned with every complete response", () => {
        for (const [group, rows] of Object.entries(corpus.daily)) {
            assert.equal(setup.NPC.DIALOGUE_VOICE_TAGS[group].length, rows.length);
        }
        for (const [group, rows] of Object.entries(corpus.social)) {
            assert.equal(setup.SocialActions.VOICE_TAGS[group].length, rows.length);
        }
    });
    test("zero personality dimensions are real values and missing dimensions are neutral", () => {
        const base = setup.NPC.voiceWeights(person());
        const empty = setup.NPC.voiceWeights(person({ personality: {} }));
        const missing = setup.NPC.voiceWeights(person({ personality: { courage: null, sociability: undefined } }));
        assert.equal(empty.anxious, base.anxious);
        assert.equal(missing.anxious, base.anxious);
        assert.equal(missing.reserved, base.reserved);
        assert(setup.NPC.voiceWeights(person({ personality: { courage: 0 } })).anxious > base.anxious);
        assert(setup.NPC.voiceWeights(person({ personality: { sociability: 0 } })).reserved > base.reserved);
    });
    test("a reserved suspicious resident selects more reserved replies than an outgoing one", () => {
        const quiet = person({ traits: ["quiet"], personality: { sociability: 0, suspicion: 90, courage: 80 } });
        const open = person({ personality: { sociability: 100, suspicion: 0, courage: 80 } });
        const a = counts(quiet), b = counts(open);
        assert(a.reserved > b.reserved * 1.7, JSON.stringify({ a, b }));
    });
    test("fear and courage change selection without making all replies the same", () => {
        const afraid = person({ traits: ["cowardly"], personality: { courage: 0, suspicion: 100 }, state: { mood: "anxious" } });
        const brave = person({ personality: { courage: 100, suspicion: 0 } });
        const a = counts(afraid), b = counts(brave);
        assert(a.anxious > b.anxious * 3, JSON.stringify({ a, b }));
        assert(Object.values(a).filter(n => n > 0).length >= 5);
    });
    test("real relationship warmth affects the voice without changing the action outcome", () => {
        const a = person({ playerRelation: { trust: 90, affinity: 85 } });
        const b = person({ playerRelation: { trust: -90, affinity: -85 } });
        assert(counts(a).warm > counts(b).warm * 3);
        assert(setup.SocialActions.LINES.fr.giftRejected.length >= 4);
        assert(!setup.SocialActions.LINES.fr.giftRejected.some(s => /cadeau est accept\u00e9/iu.test(s)));
    });
    test("grief and acute illness exclude flippant dry variants", () => {
        for (const mood of ["grieving", "suffering", "sick", "exhausted"]) {
            const p = person({ state: { mood }, personality: { sociability: 100, empathy: 0 } });
            assert.equal(setup.NPC.voiceWeights(p).dry, 0);
            const c = counts(p, 300);
            assert.equal(c.dry, 0, mood);
        }
    });
    test("language switches keep the same social moment and voice choice", () => {
        const p = scene();
        for (const group of Object.keys(corpus.daily)) {
            const seen = [];
            for (const lang of Object.keys(languages)) language(lang, () => {
                const answer = setup.NPC.dialogueLine(p, group, "locale-invariant");
                seen.push(setup.NPC.CONVERSATION_LINES[lang][group].indexOf(answer));
            });
            assert(seen.every(i => i >= 0 && i === seen[0]), `${group}: ${seen}`);
        }
        for (const group of Object.keys(corpus.social)) {
            const seen = [];
            for (const lang of Object.keys(languages)) language(lang, () => {
                const answer = setup.SocialActions.line(p, group, "locale-invariant");
                const toned = setup.SocialActions.TONE_LINES[lang][group] || { hard: [], soft: [] };
                seen.push([...setup.SocialActions.LINES[lang][group], ...toned.hard, ...toned.soft].indexOf(answer));
            });
            assert(seen.every(i => i >= 0 && i === seen[0]), `${group}: ${seen}`);
        }
    });
    test("v0.4.3: harsh and gentle replies exist in four languages with the same placeholders", () => {
        const T = setup.SocialActions.TONE_LINES;
        const groups = Object.keys(T.en);
        assert(groups.length >= 37);
        for (const lang of Object.keys(languages)) {
            assert.deepEqual(Object.keys(T[lang]), groups, lang);
            for (const group of groups) for (const tone of ["hard", "soft"]) {
                assert(setup.SocialActions.LINES[lang][group], `${lang}/${group}: no ordinary replies`);
                assert.equal(T[lang][group][tone].length, T.en[group][tone].length, `${lang}/${group}/${tone}`);
                T[lang][group][tone].forEach((line, i) => {
                    assert(line.length > 3 && !/[‹›]/u.test(line), `${lang}/${group}/${tone}`);
                    assert.equal(tokens(line), tokens(T.en[group][tone][i]), `${lang}/${group}/${tone}/${i}`);
                });
            }
        }
    });
    test("v0.4.3: a harsh and a gentle adult answer differently; children and mourners keep the ordinary replies", () => {
        const A = setup.SocialActions, bank = A.TONE_LINES[A.language()].insult;
        const answers = p => Array.from({ length: 200 }, (_, i) => A.toneLine(p, "insult", `t${i}`, 1)).filter(Boolean);
        const make = extra => person({ id: "tone-test", age: 30, ...extra });
        const hard = answers(make({ personality: { aggression: 90, empathy: 30 } }));
        const soft = answers(make({ personality: { aggression: 20, empathy: 85 } }));
        assert(hard.length > 90 && hard.length < 170, `hard ${hard.length}`);
        assert(soft.length > 90 && soft.length < 170, `soft ${soft.length}`);
        assert(bank.hard.every(l => hard.includes(l)) && hard.every(l => bank.hard.includes(l)));
        assert(bank.soft.every(l => soft.includes(l)) && soft.every(l => bank.soft.includes(l)));
        assert.equal(answers(make({ personality: { aggression: 50, empathy: 50 } })).length, 0);
        assert.equal(answers(make({ age: 12, personality: { aggression: 90, empathy: 30 } })).length, 0);
        assert.equal(answers(make({ personality: { aggression: 90, empathy: 30 }, state: { mood: "grieving" } })).length, 0);
    });
    test("v0.4.3: an unknown resident's description takes no capital in the middle of a sentence", () => {
        const describe = { en: "A woman, short", fr: "Une femme, petite", es: "Una mujer, baja", hu: "Egy nő, alacsony" };
        for (const [lang, value] of Object.entries(describe)) language(lang, () => {
            const lower = value[0].toLowerCase() + value.slice(1);
            assert(setup.t("restaurant.result.shared", { name: value }).includes(lang === "hu" ? `teszel ${lower}` : lower), lang);
            assert(setup.t("lower.result.barCaughtListening", { name: value }).startsWith(value), lang);
            assert(setup.t("restaurant.result.shared", { name: "Una" }).includes("Una"), lang);
        });
    });
    test("repeated reads and save-shaped clones do not reroll a reply", () => {
        const p = scene();
        const a = setup.NPC.dialogueLine(p, "smallTalkWarm", "stable");
        const b = setup.NPC.dialogueLine(p, "smallTalkWarm", "stable");
        const clone = JSON.parse(JSON.stringify(p));
        const c = setup.NPC.dialogueLine(clone, "smallTalkWarm", "stable");
        assert.equal(a, b); assert.equal(a, c);
    });
    test("selection consumes no world RNG and writes no invented biography", () => {
        scene(); const p = person();
        const before = JSON.stringify(p), rng = JSON.stringify(State.variables.rngState);
        for (let i = 0; i < 500; i++) setup.NPC.voiceLineIndex(p, ["a", "b"], ["warm", "reserved"], "read", i, 1);
        assert.equal(JSON.stringify(p), before);
        assert.equal(JSON.stringify(State.variables.rngState), rng);
    });
    test("missing and empty legacy pools remain safe", () => {
        assert.equal(setup.NPC.voiceLineIndex(null, [], null, "none"), -1);
        const i = setup.NPC.voiceLineIndex(null, ["one", "two"], null, "legacy");
        assert(i === 0 || i === 1);
    });
    test("working and minimum age tags cannot invent employment or adulthood", () => {
        const lines = ["any", "work", "adult"];
        const tags = [{ tone: "plain" }, { tone: "plain", working: true }, { tone: "plain", minimumAge: 18 }];
        for (const age of [8, 17, undefined]) for (let i = 0; i < 30; i++) {
            const p = person({ age });
            assert.equal(setup.NPC.voiceLineIndex(p, lines, tags, "guarded", i, 1), 0);
        }
    });
    test("active Hum silence filters audible cues in every locale", () => {
        const old = setup.SceneAudio.humSilenceActive;
        try {
            setup.SceneAudio.humSilenceActive = () => true;
            for (const term of ["Bourdon", "Hum", "Zumbido", "Z\u00fag\u00e1s"]) {
                for (let i = 0; i < 25; i++) assert.equal(setup.NPC.voiceLineIndex(person(), [term, "quiet"], ["plain", "plain"], "silence", i), 1);
            }
        } finally { setup.SceneAudio.humSilenceActive = old; }
    });
    test("an empty spontaneous gift transfers no object, money or supply", () => {
        const p = scene(), A = setup.SocialActions;
        const profile = A.ensureProfile(p);
        profile.carriedItems = []; profile.wallet = 0;
        const stock = setup.NPCEconomy.stock, disposable = setup.NPCEconomy.disposableTokens;
        const add = setup.Inventory.addSupply, tokens = A.addPlayerTokens;
        let transfers = 0;
        try {
            setup.NPCEconomy.stock = () => 0;
            setup.NPCEconomy.disposableTokens = () => 0;
            setup.Inventory.addSupply = () => { transfers++; };
            A.addPlayerTokens = () => { transfers++; };
            const result = A.giveNpcGiftToPlayer(p);
            assert(setup.SocialActions.LINES[setup.SocialActions.language()].npcGiftEmpty.includes(result));
            assert.equal(transfers, 0);
            assert.equal(profile.memory.lastNpcGiftDay, A.day());
        } finally {
            setup.NPCEconomy.stock = stock; setup.NPCEconomy.disposableTokens = disposable;
            setup.Inventory.addSupply = add; A.addPlayerTokens = tokens;
        }
    });
    test("partial debt accounts keep the paid amount without claiming the whole debt is settled", () => {
        for (const lang of Object.keys(languages)) language(lang, () => {
            const key = "npc.autonomy.account.repayment.actor";
            const text = setup.t(key, { target: "TEST_CREDITOR", amount: 7 });
            assert(text.includes("TEST_CREDITOR")); assert(text.includes("7"));
            assert(!/debt is (settled|cleared)|dette (est )?(effac\u00e9e|sold\u00e9e)/iu.test(text));
        });
    });
    test("old warnings and unknown spouses are not spliced into the generic ambient pool", () => {
        const fr = setup.NPC.CONVERSATION_LINES.fr;
        assert(!fr.ambientLore.some(s => /une alarme|un garde passe|ma femme|mon mari/iu.test(s)));
        assert(![...fr.openingAcceptable, ...fr.openingWary].some(s => /tu es nouve|nouvel arrivant/iu.test(s)));
    });
    test("all four cults retain twenty localized sermons each", () => {
        for (const cult of ["circle", "ashWitnesses", "humListeners", "lastFlame"]) {
            for (let i = 1; i <= 20; i++) for (const lang of Object.keys(languages)) {
                const text = setup.translations[lang][`assembly.sermon.${cult}.${i}`];
                assert.equal(typeof text, "string"); assert(text.length >= 70);
            }
        }
    });
    test("specific wage, debt and training prices survive the new prose", () => {
        for (const lang of Object.keys(languages)) language(lang, () => {
            const lesson = setup.t("conversation.mentor.offer.learn", { cost: 17 });
            const loan = setup.t("npc.initiative.loanOffer.result.accept", { amount: 13, owed: 19, name: "TEST_NAME" });
            const partial = setup.t("npc.initiative.debtDemand.result.partial", { paid: 5, remaining: 11, name: "TEST_NAME" });
            assert(lesson.includes("17")); assert(loan.includes("13") && loan.includes("19"));
            assert(partial.includes("5") && partial.includes("11"));
        });
    });
    test("adjacent session seeds actually reach multiple complete responses", () => {
        const p = person(), pool = setup.NPC.CONVERSATION_LINES.fr.smallTalkWarm;
        const choices = new Set();
        for (let i = 1; i <= 300; i++) choices.add(setup.NPC.voiceLineIndex(p, pool, setup.NPC.DIALOGUE_VOICE_TAGS.smallTalkWarm, "smallTalkWarm", "same", i));
        assert(choices.size >= 15, `only ${choices.size} choices`);
    });
    test("Spanish appearances agree with female and person nouns without recolouring hair", () => {
        language("es", () => {
            for (const sex of ["female"]) {
                const p = person({ sex, age: 35, appearance: { height: "tall", bodyMass: "slim", hairColor: "white", hairLength: "long", distinguishingFeature: "none" } });
                const before = JSON.stringify(p);
                const unknown = setup.NPC.physicalDescription(p, true);
                const known = setup.NPC.physicalDescription(p, false);
                assert(unknown.includes("alta") && unknown.includes("delgada"), unknown);
                assert(unknown.includes("pelo blanco largo"), unknown);
                assert(known.includes("Adulta"), known);
                assert.equal(JSON.stringify(p), before);
            }
            const boy = person({ sex: "male", age: 8, appearance: { height: "short", bodyMass: "plump", hairColor: "red", hairLength: "short", distinguishingFeature: "none" } });
            const girl = JSON.parse(JSON.stringify(boy)); girl.sex = "female";
            assert(setup.NPC.physicalDescription(boy, false).includes("Ni\u00f1o"));
            assert(setup.NPC.physicalDescription(girl, false).includes("Ni\u00f1a"));
        });
    });
    test("an archived resident remains anonymous and does not regain a cosmetic profile", () => {
        const p = person({ sex: "female", appearance: undefined });
        language("fr", () => assert.equal(setup.NPC.physicalDescription(p, true), setup.t("npc.sex.woman")));
        assert.equal(p.appearance, undefined);
    });

}
