#!/usr/bin/env node
/* Reproducible inventory, not a narrative simulation and not a browser test.
 * Reports actual runtime public registry and authored Living Stories metadata. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadAndValidateManifest,createBundle} from './javascript-tools.mjs';
import {createRuntime} from '../tests/runtime-fixture.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const validation=loadAndValidateManifest();
const {setup}=createRuntime(createBundle(validation,{developerTools:true}));
const catalog=JSON.parse(fs.readFileSync(path.join(HERE,'narratives/catalogue.json'),'utf8'));
const C=setup.LivingConnections,L=setup.LivingStories;
const objectCandidates=new Set([
 'bottle_ledger','borrowed_coat','unsent_letter','borrowed_name','witness_shoes',
 'shared_key','honest_thief','portrait','washed_shirt','name_for_grave','weighted_scale',
 'sealed_list','burner_receipt','borrowed_stamp','confession_copy','priority_bed',
 'grain_of_proof','price_of_silence','clean_apron','common_rope','mycelium_offcuts',
 'missing_bell','ronde_manifest','ignifere_box','lost_spoon','rain_names'
]);
const confidential=new Set([
 'bottle_ledger','second_bowl','unsent_letter','borrowed_name','witness_shoes',
 'shared_key','honest_thief','little_stove','name_for_grave','sealed_list',
 'borrowed_stamp','confession_copy','price_of_silence','ronde_manifest',
 'mycelium_offcuts','escaped_insects','night_watch','priority_bed'
]);
const storyRows=catalog.stories.map(entry=>{
 const s=L.STORIES[entry.id];if(!s) throw Error(`Unmatched: ${entry.id}`);
 const publicStages=C.PUBLIC[entry.id]||{};
 return {
  id:entry.id,title:entry.title,family:s.family,
  sceneCount:Object.keys(s.stages).length,
  scenes:Object.values(s.stages).map(st=>({id:st.id,locationIds:st.locations,present:st.present||['a']})),
  openingVia:'5_percent_public_event_pool',
  firstCauseExistsWithoutPlayer:false,
  otherSceneAccess:'public_5_percent_and_conversation_if_due',
  characterMemory:'yes_after_witnessed_episode',
  rumoursAfterPublicScene:Object.keys(publicStages),
  noAutomaticRumourForPrivate:!Object.keys(publicStages).length,
  privacyReview:confidential.has(entry.id)?'private_or_mixed':'individual_public_review',
  uniqueObjectIntegration:'not_integrated',
  physicalObjectCandidate:objectCandidates.has(entry.id),
  futureEditorialReview:objectCandidates.has(entry.id)?'physical_object_if_justified':'no_object_needed_by_default'
 };
});
const events=Object.values(setup.ContextEvents.REGISTRY).map(def=>({
 id:def.id,family:def.family||'',locations:def.trigger?.locationIds||[],
 directlyMappedRumour:Boolean(setup.Rumours.CONTEXT_EVENT_MAP?.[def.id]),
 mayPublishViaCustomCode:'not_audited',
 connectionStatus:def.id.startsWith('living_')?'50_authored_stories_bridge'
  :def.id==='resident_public_echo_244'?'persistent_npc_public_echo'
  :'existing_context_event_unchanged'
}));
const families={};for(const item of events){const k=item.family||'unclassified';families[k]=(families[k]||0)+1;}
const output={version:'v246',method:'runtime_registry_and_catalogue_static_inspection',
 limitations:[
 'This is a structural inventory, not 45-day browser coverage or proof of visibility.',
 'Not every older story is a Living Story. Runtime registry is counted separately.',
 'Living Story openings are player-first contextual encounters, not autonomous events preceding the player.',
 'Only manually reviewed, truly public authored scenes can generate local echoes.',
 'Existing StoryObjects pilot (plush toy) and extortion notebook are separate: no story-specific physical objects were retroactively created for the 50 stories.',
 'Direct rumor mapping count excludes custom emitters that were not separately instrumented.'
 ],
 summary:{livingStories:storyRows.length,livingScenes:storyRows.reduce((v,s)=>v+s.sceneCount,0),
 livingWithMultipleScenes:storyRows.filter(s=>s.sceneCount>1).length,
 livingWithReviewedPublicEcho:storyRows.filter(s=>s.rumoursAfterPublicScene.length).length,
 livingWithObjectCandidate:storyRows.filter(s=>s.physicalObjectCandidate).length,
 eventDefinitions:events.length,directRumourMaps:events.filter(e=>e.directlyMappedRumour).length,
 storyOutcomeRumourGroups:Object.keys(setup.Rumours.STORY_OUTCOMES||{}).length,
 currentPlayerFirstLivingStoryCount:storyRows.length},
 livingStories:storyRows,contextEvents:events,eventFamilies:families};
const jsonPath=path.join(HERE,'STORY-COVERAGE-v246.json');
fs.writeFileSync(jsonPath,JSON.stringify(output,null,2)+'\n');
const yes=v=>v?'oui':'non';
let md=`# SOUPIR: The Bastion — Matrice de raccordement narratif v246\n\n`;
md+=`Inventaire vérifiable du catalogue et des définitions d'événements de la **v246**, non un audit des parties jouées.\n\n`;
md+=`## Bilan\n\n- **${output.summary.livingStories} Living Stories** (${output.summary.livingScenes} scènes), dont **${output.summary.livingWithMultipleScenes} arcs à plusieurs scènes**.\n`;
md+=`- **${output.summary.livingWithReviewedPublicEcho} histoires** possèdent au moins une scène publique autorisée à produire un écho local après sa résolution.\n`;
md+=`- **${output.summary.livingWithObjectCandidate} histoires** contiennent potentiellement des objets matériels intéressants, mais aucun objet spécifique n'y a été ajouté en v246.\n`;
md+=`- **${output.summary.eventDefinitions} définitions** dans le registre ContextEvents, dont **${output.summary.directRumourMaps} mappages directs** dans la carte de rumeurs. **${output.summary.storyOutcomeRumourGroups} groupes** de rumeurs de conclusions sont déclarés séparément. Ces nombres ne mesurent pas l'ensemble des émetteurs spécialisés.\n\n`;
md+=`## Raccordements réellement livrés\n\n`;
md+=`1. Les épisodes *déjà vécus* des 50 histoires deviennent des sujets de conversation pour les protagonistes qui en ont été témoins. Aucun détail non vécu n'est inventé.\n`;
md+=`2. Une suite d'histoire prête, avec les bons protagonistes présents au bon lieu, peut être ouverte directement depuis une conversation **sans nouveau tirage à 5 %**. Ses choix, délais et conséquences sont ceux du scénario original.\n`;
md+=`3. Seules des scènes publiques explicitement relues peuvent produire une rumeur locale limitée à ce qui était observable ; les transactions confidentielles, motifs et secrets ne sont pas publiés automatiquement.\n`;
md+=`4. Les autres systèmes (autonomie sociale, peluche, carnet des racketteurs, confidences privées, enquêtes et anciens arcs) conservent leurs connexions antérieures. Pas de conversion silencieuse des intrigues scénarisées en vérités préexistantes.\n\n`;
md+=`## Matrice des 50 Living Stories\n\n`;
md+=`| Histoire | Famille | Scènes | Suite par dialogue | Écho public autorisé | Objet à envisager | Confidentialité à préserver |\n|---|---|---:|---|---|---|---|\n`;
for(const s of storyRows){md+=`| ${s.title} (\`${s.id}\`) | ${s.family} | ${s.sceneCount} | ${s.sceneCount>1?'oui, si étape prête':'sans suite'} | ${s.rumoursAfterPublicScene.length?s.rumoursAfterPublicScene.join(', '):'aucun'} | ${yes(s.physicalObjectCandidate)} | ${s.privacyReview==='private_or_mixed'?'oui':'selon la scène'} |\n`;}
md+=`\n## Registre des événements préexistants (100 définitions)\n\n`;
md+=`Pour chaque événement, « rumeur directe » signifie uniquement un mappage déclaré dans \`Rumours.CONTEXT_EVENT_MAP\` ; **non** ne veut pas dire qu'aucun dialogue, aucun \`EventLedger\` ni aucun émetteur personnalisé n'existe.\n\n`;
md+=`| Événement | Famille | Rumeur directe |\n|---|---|---|\n`;
for(const event of events) md+=`| \`${event.id}\` | ${event.family} | ${yes(event.directlyMappedRumour)} |\n`;
md+=`\n## Limites et chantiers encore ouverts\n\n`;
md+=`- Les 50 ouvertures *Living Stories* commencent au contact du joueur : elles ne sont pas des chaînes d'événements autonomes préexistantes. Les rendre autonomes exigerait une réécriture éditoriale et des actes NPC sans choix du joueur.\n`;
md+=`- La possibilité de suivre une suite par dialogue n'est pas une garantie : il faut qu'elle soit arrivée à échéance et que la personne et le lieu conviennent.\n`;
md+=`- Les rumeurs ne couvrent que les scènes publiques relues. Il serait incorrect de rendre publiques les scènes privées simplement pour augmenter une statistique de découverte.\n`;
md+=`- Les objets du catalogue (lettres, manteau, reçu, etc.) sont narratifs dans le texte et ne sont **pas** devenus des exemplaires \`StoryObjects\` en v246. Leur conversion doit être décidée histoire par histoire, avec tests d'inventaire et de persistance.\n`;
md+=`- La revue recense 100 événements publics ; elle ne prouve pas que toutes les histoires des modules de quartier disposent de cinq portes d'entrée. Un audit navigateur mesure ce que le joueur perçoit réellement.\n`;
md+=`- Les 5 % globaux des événements publics ne changent pas. L'identité et le délai des suites ne changent pas. Les tirages de la peluche restent indépendants.\n\n`;
md+=`## Protocole Claude recommandé\n\n`;
md+=`Comparer v245/v246 à mêmes graines : actes sociaux autonomes identiques pour un joueur passif ; nombre de suites Living Stories réellement ouvertes par les nouveaux dialogues ; nombre de nouveaux fragments connus ; ratio rumeurs de fond/nommées ; absence de secrets publiés ; sauvegarde F5 avant et après suite ; anti-double-clic ; 45 jours de survie et 4 mondes de 60 jours.\n`;
fs.writeFileSync(path.join(HERE,'STORY-COVERAGE-v246.md'),md);
console.log(JSON.stringify(output.summary,null,2));
