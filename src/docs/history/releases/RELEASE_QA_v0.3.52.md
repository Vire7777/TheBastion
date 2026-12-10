# Rapport — nouveaux décors de convois (v0.3.52 CANDIDATE)

## Provenance et périmètre

- Base : archive complète v0.3.51 SHA-256 `9659fbabbbdd26e2988e1ec011b35472d4ce12ed18a36b64a9aa6885221247f1`. L'archive d'origine reste intacte.
- Sept bandes WebP additionnelles réalisées à partir des paysages OpenAI approuvés ; six scènes demandées (viaduc, deux forêts hostiles, marais, désert, montagne) et une variation de forêt montagneuse pour remplacer la ville dans la rotation.
- Douze biomes naturels **actifs** dans le laboratoire TEST ; le biome `ruins` est exclu des choix de trajet, son ancien WebP archivé sans modification.
- Les zones des PNG où un camion avait été dessiné ont été exclues lors du recadrage. Les plans de route et le camion SVG restent indépendants.
- Aucun autre système de jeu ou mission officielle modifié. Les icônes de la carte hexagonale ne font pas partie de cette passe, qui ne porte que sur les décors validés.

## Nouveau contenu (SHA-256 des fichiers intégrés)

| Décor | Fichier WebP (dans src/assets) | SHA-256 |
|---|---|---|
| forest-highlands | `backgrounds/convoy/forest-highlands.webp` | `087ad619f5cf7843d1d1e4bcaba9122e3060c01aeb933e574750cdac407d8bd4` |
| forest-abyss | `backgrounds/convoy/forest-abyss.webp` | `d494f2aa6d45f63abb4efa21d8c70fd101dfa15b49d374d7d6f9bd1ade0ba5e8` |
| forest-tunnel | `backgrounds/convoy/forest-tunnel.webp` | `9e7b49565cf60c55989084890957c6dbabba30b856f35a17884e0e73df61d409` |
| rail-viaduct | `backgrounds/convoy/rail-viaduct.webp` | `89f81c5e2a9288486a5732a3a2c1be1c2b14e13e0e31c73d4d326abc8b35b183` |
| marsh | `backgrounds/convoy/marsh.webp` | `caf80246594757f8d3063fff034137960c22a37e417ebb2737c51043c68f1682` |
| ash-desert | `backgrounds/convoy/ash-desert.webp` | `3f508fb98cf997eb1a54ecc29659fd99e6b94e0213ee6df1f499d86cf8a2eea2` |
| mountain-high | `backgrounds/convoy/mountain-high.webp` | `c6bd86d98c2528151a36465416260f70d36074f46501a8911056f80c869ac93c` |

## Validations réellement terminées

- `validate-javascript.mjs` : OK, 573 modules JS, 116 actifs dans le manifeste des ressources ; zéro fichier manquant, violation ou erreur syntaxique.
- `verify-expedition-landscapes-352.mjs` : PASS, 12 paysages actifs, 7 nouvelles empreintes et aucune ville dans le tirage.
- `verify-bestiary-reference-350.mjs` et `verify-expedition-world-351.mjs` : PASS après autorisation du numéro de version supérieur.
- `qa-i18n-full-136.mjs` : PASS, 52 856 traductions existantes dans quatre langues.
- `browser-expedition-world-352.mjs` : PASS sur le HTML compilé : carte hexagonale, compétence Orientation, ressource non renouvelable, évacuation des blessés, trajet aller/livraison/retour, 12 décors chargés et absence d'altération de campagne.
- `browser-sidebar-viewport-342.mjs` : 11/11, `browser-expedition-closure-343.mjs` : PASS, `browser-expedition-world-351.mjs` : PASS (mise à jour du cas de ville retirée), `browser-expedition-survival-348.mjs` : PASS.
- Tests Node ciblés (`expedition|v345|v346|v347|v348|scene images`) : **83/83**, zéro échec.
- Suite générale Node : **NON TERMINÉE**. Shard 1/16 réussi (183/183), exécution multi-shards interrompue par limite de temps. Les autres groupes n'ont pas de résultat final ; ne pas présenter 2 921/2 921 comme vérifiés.
- Tweego : **deux compilations identiques**, SHA-256 `cbb63e9d9eb10b6b80cb5a2f30c5e516c6858c471b677073993623fab13a03c4`. **Reconstruction à froid depuis les ZIP de livraison réussie**, HTML identique octet par octet et test Chromium des 12 panoramas repassé. Voir preuve QA `cold/cold-reconstruction-352.md`.

## Limites

Les décors sont des bandes de paysage panoramiques pour la parallaxe, non des météos dynamiques. Le prototype TEST reste isolé, non persistant entre sessions et n'utilise pas de vrais PNJ. Android physique non testé.
