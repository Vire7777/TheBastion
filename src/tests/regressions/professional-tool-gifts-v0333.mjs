import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from '../runtime-fixture.mjs';

const {setup,State} = createRuntime(createBundle(loadAndValidateManifest()));
const rules = setup.SocialActions.TOOL_GIFT_FIT;
const active = setup.Items.all().filter(x=>x.effects?.slot==='tool' && x.category!=='relic');
assert.equal(active.length,25);
assert.equal(Object.keys(rules).length,25);
for (const tool of active) {
    assert(tool.giftable && rules[tool.id]);
    assert(rules[tool.id].ideal.length > 0,`${tool.id} must have a plausible work match`);
    for (const occupation of [...rules[tool.id].ideal,...rules[tool.id].related])
        assert(setup.NPC.OCCUPATIONS[occupation],`${tool.id}: unknown NPC trade ${occupation}`);
}
for (const lang of ['fr','en','es','hu']) {
    const bank=setup.SocialActions.LINES[lang];
    for (const group of ['giftToolWelcomed','giftToolPuzzled','giftToolRejected']) {
        assert.equal(bank[group].length,5,`${lang}: five authored responses ${group}`);
        for(const line of bank[group]) {
            const shown=setup.NPC.interpolateDialogue(line,{gift:'test-object'});
            assert(!shown.includes('{gift}'),`${lang}/${group}: all gift placeholders interpolate`);
        }
        assert(bank[group].every(line=>line.length > 30),`${lang}: no empty or placeholder reaction`);
    }
}
assert.equal(setup.SocialActions.VOICE_TAGS.giftToolWelcomed.length,5);
assert.equal(setup.SocialActions.VOICE_TAGS.giftToolPuzzled.length,5);
assert.equal(setup.SocialActions.VOICE_TAGS.giftToolRejected.length,5);
console.log('PASS: all 25 ordinary active tools have explicit job matches; 60 reactions across FR/EN/ES/HU');

function reset(inventory=['smithingHammer']) {
    State.variables=baseVariables(setup,{day:11,hour:12,minute:0,locationId:4,money:100,inventory,foodRations:0,rondePortions:0,waterFlasks:0});
    State.passage='BastionCentralSquare';
    setup.CharacterCreation.ensureCharacter();
    const p=setup.NPC.ensurePopulation().find(p=>p.alive&&Number(p.age)>=18);
    assert(p);p.state.mood='neutral';p.personality.aggression=40;
    p.playerRelation.affinity=0;
    return p;
}
const oldScore=setup.InteractionResolution.score;
setup.InteractionResolution.score=(_person,opts)=>({total:opts.baseModifier,components:{appearance:0}});
try {
    let p=reset();p.occupation='blacksmith';p.traits=[];
    const good=setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('smithingHammer'));
    assert(good>=10,`Smith should enthusiastically welcome a forge hammer: ${good}`);
    assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition('smithingHammer')),'ideal');
    let result=setup.SocialActions.resolveGift(p,'smithingHammer');
    assert(setup.SocialActions.LINES.en.giftToolWelcomed.includes(result.text),result.text);
    assert(!setup.Economy.inventory().includes('smithingHammer'));
    assert(p.playerRelation.affinity>0);
    console.log('PASS: blacksmith happily receives forge hammer; physical transfer, relationship improvement');

    p=reset();p.occupation='rondeCutter';p.traits=['curious','kind'];
    const awkward=setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('smithingHammer'));
    assert(awkward>=-2&&awkward<=1,`Curious ronde cutter should be bewildered, not delighted: ${awkward}`);
    const moreUseful=setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('hookedKnife'));
    assert(moreUseful>=10 && moreUseful>awkward);
    assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition('smithingHammer')),'mismatch');
    const before=p.playerRelation.affinity;
    result=setup.SocialActions.resolveGift(p,'smithingHammer');
    assert(setup.SocialActions.LINES.en.giftToolPuzzled.includes(result.text),result.text);
    assert(!setup.Economy.inventory().includes('smithingHammer'),'acceptance transfers real item');
    assert.equal(p.playerRelation.affinity,before,'confused acceptance must not farm affection');
    console.log('PASS: thoughtful ronde cutter politely puzzled by an unsuitable hammer, no affection gain');

    p=reset();p.occupation='rondeCutter';p.traits=['hotTempered'];p.state.mood='irritated';
    const angry=setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('smithingHammer'));
    assert(angry < -2,`Irritated ronde cutter should reject foreign tool: ${angry}`);
    const before2=p.playerRelation.affinity;
    result=setup.SocialActions.resolveGift(p,'smithingHammer');
    assert(setup.SocialActions.LINES.en.giftToolRejected.includes(result.text),result.text);
    assert(setup.Economy.inventory().includes('smithingHammer'),'refused gift stays with player');
    assert(p.playerRelation.affinity<before2,'angry refusal has social consequence');
    console.log('PASS: hot-tempered ronde cutter rejects the same hammer, item retained and relationship worsens');

    p=reset(['peddlerCompass','mushroomBroth','smithingHammer','hookedKnife']);p.occupation='rondeCutter';p.traits=[];
    assert(setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('peddlerCompass'))>=7,'relic must remain valued');
    assert(setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('mushroomBroth'))<setup.SocialActions.giftScore(p,setup.SocialActions.giftDefinition('peddlerCompass')));
    p.occupation='rondeRunner';
    assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition('smithingHammer')),'mismatch','A Ronde collector also finds a forge hammer unrelated');
    assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition('peddlerCompass')),null);
    assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition('mushroomBroth')),null);
    for(const tool of active) {
        const ideal=rules[tool.id].ideal[0];p.occupation=ideal;p.traits=[];
        assert.equal(setup.SocialActions.toolGiftFit(p,setup.SocialActions.giftDefinition(tool.id)),'ideal',`${tool.id}: best job affinity`);
    }
    assert.equal(setup.Items.all().length,83,'v0.3.36 catalogue retired city map');
    assert.equal(setup.Items.all().filter(x=>x.category==='material').length,14);
    console.log('PASS: old-world relics/food unaffected, construction materials unchanged and all ideal tool matches work');
} finally { setup.InteractionResolution.score=oldScore; }
console.log('PASS: v0.3.33 trade-sensitive gift reaction regression');
