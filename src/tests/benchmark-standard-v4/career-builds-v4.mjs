/* V4 benchmark character creation: choose a plausible PROFESSIONAL past for
 * each career independently of personality. Use CharacterCreation's actual
 * legal choice and point-allocation APIs, never inject levels, ranks or jobs.
 * The V3 profile catalogue, world seeds, and narrative counters stay frozen. */
import {CAREERS} from '../benchmark-standard-v3/profiles-v3.mjs';
const skillCorrections = Object.freeze({
  'eleveur-insectes':['trapping','observation','preservation'],
  'presse-myc':['mycology','crafting','endurance'],
  'coupe-ronde':['trapping','agility','mycology'],
  'fosse-insectes':['trapping','commerce','streetwise'],
  'mafieux-eau':['pharmacology','streetwise','persuasion']
});
const traitChoices=Object.freeze({
  'marchand':'charismatic','coursier':'tough','forgeron':'inventive',
  'reparateur':'inventive','eleveur-insectes':'keenEyes','presse-myc':'resistant',
  'coupe-ronde':'tough','cuisinier':'ironStomach','reserve-restaurant':'keenEyes',
  'manutentionnaire':'tough','magasinier':'keenEyes','soignant':'steadyHands',
  'pharmacien':'steadyHands','garde':'tough','inspecteur':'keenEyes',
  'artiste':'artisticMind','marchand-independant':'charismatic','expeditionnaire':'keenEyes',
  'mafieux-livraison':'quietStep','mafieux-recouvrement':'charismatic',
  'mafieux-protection':'tough','mafieux-escort':'charismatic',
  'mafieux-eau':'keenEyes','conseiller':'charismatic',
  'jeux-pegre':'lucky','fosse-insectes':'lucky'
});
const backgroundFor=career=>{
  if(career.id.startsWith('mafieux-')||['jeux-pegre','fosse-insectes','marchand-independant'].includes(career.id))return 'underclass';
  if(['coursier','expeditionnaire','artiste','coupe-ronde'].includes(career.id))return 'beyondWalls';
  if(['conseiller','inspecteur','marchand','magasinier','reserve-restaurant'].includes(career.id))return 'anotherBastion';
  return 'anotherBastion';
};
export const CAREER_BUILDS_V4=Object.freeze(Object.fromEntries(CAREERS.map(c=>[
  c.id,Object.freeze({
    age:c.occupation==='rondeCollector'?22:c.occupation==='politicalAdviser'?34:28,
    occupation:c.occupation,background:backgroundFor(c),
    traits:Object.freeze([traitChoices[c.id]].filter(Boolean)),
    focus:Object.freeze([...(skillCorrections[c.id]||c.skills)])
  })
])));

export function prepareLegalCareerBuildV4(setup,career){
  const C=setup.CharacterCreation;
  const spec=CAREER_BUILDS_V4[career.id];
  if(!spec)throw Error('Unknown professional build '+career.id);
  const ch=C.ensureCharacter();
  // This is the age selector's value in the standard UI's permitted 18-64 range;
  // no career state or skill score is written directly. An ex-Ronde collector
  // genuinely needs to be young; an ex-adviser must be at least thirty.
  if(spec.age<18||spec.age>64)throw Error('Illegal age');
  ch.age=spec.age;
  for(const [skill,allocated] of Object.entries({...ch.skillAllocations})){
    for(let i=0;i<allocated;i++)if(!C.removeSkillPoint(skill))throw Error('Failed to undo legacy point '+skill);
  }
  if(!C.selectOccupation(spec.occupation))throw Error('Illegal former occupation '+spec.occupation+' for '+career.id);
  C.selectBackground(spec.background);
  if(C.ensureCharacter().background!==spec.background)throw Error('Illegal background '+spec.background);
  for(const trait of spec.traits){
    if(C.hasTrait(trait))continue;
    const result=C.toggleTrait(trait);
    if(!result?.ok||!C.hasTrait(trait))throw Error('Cannot afford legal trait '+trait+' for '+career.id);
  }
  const allSkills=new Set(C.data.skills.map(s=>s.id));
  for(const id of spec.focus)if(!allSkills.has(id))throw Error('Unknown professional skill '+id+' for '+career.id);
  // Spend the legal starting points on the career's relevant skills. First
  // cover glaring weaknesses, then deepen specialties (within player caps).
  for(let target=1;target<=5 && C.skillPointsRemaining()>0;target++){
    for(const id of spec.focus){
      if(C.skillPointsRemaining()<=0)break;
      if(C.skillValue(id)<target && C.skillValue(id)<C.skillCap(id)){
        if(!C.addSkillPoint(id))throw Error('Skill allocation rejected '+id);
      }
    }
  }
  const state=C.ensureCharacter();
  const skillValues=Object.fromEntries(spec.focus.map(id=>[id,C.skillValue(id)]));
  const result={career:career.id,occupation:state.occupation,age:state.age,
    background:state.background,traits:[...state.traits],
    relevantSkills:skillValues,allocations:{...state.skillAllocations},
    unspentSkillPoints:C.skillPointsRemaining(),unspentTraitPoints:C.traitPointsRemaining()};
  if(state.occupation!==spec.occupation || Object.values(skillValues).some(x=>x<1))
    throw Error('Incompatible professional character '+career.id+' '+JSON.stringify(result));
  if(spec.traits.some(t=>!state.traits.includes(t)))throw Error('Missing professional trait');
  return result;
}
