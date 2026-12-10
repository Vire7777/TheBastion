# SOUPIR: The Bastion — v0.3.62 CANDIDAT

Base exclusive : v0.3.61 CANDIDAT, SHA-256 de l'archive source : `fc0a79dfa52ad0faa08fc0f65a9d0a0edb90f20718bb1f4157d21d1324ebd503`.

## Migration narrative dans le laboratoire TEST

Le module `javascript/89-expedition-prototypes/20-expedition-narrative-362.js` consomme en lecture seule les définitions et traductions des expéditions historiques. Les fichiers officiels d'expédition, les traductions historiques, les romans, les living stories et les ressources visuelles et audio ne sont pas modifiés.

| Groupe | Identifiants migrés |
|---|---|
| Rondes (3) | approach, harvest, withdrawal |
| Chasse (3) | trail, contact, return |
| Fouille et reconnaissance (3) | entry, search, exit |
| Convoi (3) | road, obstacle, homeward |
| Incidents (10) | mangeDouce, igniferNest, crocheuseTrap, rondeAlarm, mortBlancheVeil, verrierGallery, bourdonShift, livingWar, ashStorm, burnerTrace |
| Dilemmes (4) | burnerCheckpoint, burnerRequisition, escapedWounded, humanTribute |

26 définitions et 79 choix historiques. Les textes, clés des issues, pondérations de compétences, seuils et deltas diplomatiques historiques sont réutilisés ; les effets sur le jeu sont adaptés au modèle local du laboratoire. Les 3 scènes de base par catégorie ont des issues génériques historiques, complétées par le résultat local de la récolte. Le texte de retour est adapté en l'absence de butin pour ne pas annoncer une prise inexistante. Le journal historique du tribut ne s'affiche qu'en cas de livraison effective. Les rôles réels, la sélection canonique des captifs, les salaires, la réputation et les effets persistants ne sont pas encore raccordés : aucune mutation des PNJ, de la population, de l'économie, de l'horloge, de la santé, des relations ou des possessions de la vraie partie. Les captifs du TEST sont six personnages fictifs et leur effectif est conservé dans le bilan.

Les quatre missions hexagonales ont une chaîne approche/objectif/retrait sur un premier lieu pertinent. Le joueur peut différer avant la récolte et revenir ; un même lieu ne produit pas une deuxième collecte. Les autres ressources et rencontres du prototype sont conservées. Les espèces communes utilisent une variante canonique à 65 % et leur variante précédente à 35 %. Les cinq nouveaux types de dangers sont placés sur des terrains appropriés sans remplacer les sites d'objectif. Les cartes restent connexes et ont 25 à 45 cases.

Les quatre missions de convoi conservent le quota de déplacement aller/retour. Deux étapes reçoivent des incidents canoniques, les autres gardent les événements génériques du prototype. Les trois scènes de convoi et le dilemme spécifique sont intégrés dans les bonnes phases ; le tribut se décide au moment de la livraison. Le délai expérimental augmente de six heures à l'aller et huit heures au retour pour les scènes supplémentaires. Les décisions ont des conséquences locales sur les marchandises, le temps, le groupe, l'état du véhicule, les tensions et le sort des fugitifs/captifs. Le laboratoire ne simule pas encore l'ensemble des modificateurs du moteur officiel (traits, substances, état de santé réel et réputation). Les chiffres locaux de risques et de récompenses doivent être équilibrés avant l'intégration définitive.

Cinq nouvelles rencontres sans combat (song, cup, glimmer, horizon, boot) dans les quatre langues, chacune avec deux choix et un écho conditionnel au retour si le compagnon fictif concerné est encore présent. Huit variantes de dialogue après les quatre dilemmes, choisies selon l'issue. Un carnet de route réaffiche les choix, résultats et notes du registre. La traduction suit la langue active.

Correction commune : la télémétrie de bêta exclut désormais le menu TEST et son overlay. Cette fuite de clics dans `State.variables.betaTelemetry` était présente avant la migration, découverte lors de la validation des vrais boutons Chromium. Les clics du jeu normal ne sont pas désactivés.

## Validation

- Deux compilations identiques : SHA-256 HTML `7f56d8f863e1e3eb1a7c987a5a458c645f5d478f4cc4632dbb76a8637ff3229f`. 574 modules, 117 assets, zéro erreur de syntaxe/route, contrôle des droits audio commercial.
- 52 880 valeurs historiques contrôlées (13 220 clés x 4 langues), plus vérifications spécifiques de traduction du module local.
- 1 216 comparaisons des textes historiques ; 379 résolutions déterministes forcées couvrant tous les choix et leurs issues applicables.
- 1 600 cartes générées et vérifiées, 1 591 cases de vignette, tous les incidents et les cinq vignettes générés. Quatre parcours hexagonaux complets, report/revisite/collecte unique/retour.
- 1 600 convois avec tirages réels déterministes (200 par couple difficulté/profil), tous terminés et revenus pour la politique testée. Ce n'est pas un test de toutes les politiques de jeu : les pertes humaines et les retards sont présents, notamment en difficulté extrême. Voir les distributions dans le log.
- Les régressions autonomes v359, v360 (dont 1 600 trajets génériques isolés) et v361 passent. Cinq contrôles statiques historiques passent.
- Chromium : trois parcours réussis. Le nouveau parcours vérifie les quatre langues, les boutons réels, le rejet du double clic obsolète, une réquisition (75 % cargo), la libération des captifs sans fausse livraison, la Mort Blanche sur la carte, le retour, les 13 paysages et l'identité exacte de l'état sérialisé avant/après le TEST. Les deux autres vérifient les expéditions officielles et l'infirmerie.
- Suite Node élargie : 96 tests PASS visibles avant expiration du temps imparti, aucun FAIL visible ; ne pas compter comme une suite achevée. Suite intégrale non rejouée. Pas de certification de sauvegarde native, F5, Android ou de la distribution des résultats à long terme.
