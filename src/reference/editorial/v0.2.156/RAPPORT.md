# SOUPIR: The Bastion — v0.2.156

## Objet

**Clôture de la passe de relecture littéraire structurée des modules dédiés à la pègre**. Base **EXCLUSIVEMENT** l'archive source intégrale v0.2.155. Le Conseil n'a pas été modifié. Ce travail est narratif : aucune modification des choix, des montants, des grades, des probabilités, du système de réputation ou des conséquences programmées.

La qualité littéraire reste un jugement artistique, pas un résultat prouvé par un test technique. Ici, « terminée » signifie que tous les textes des modules dédiés ont été inventoriés, que les scènes dramatiques présentant une faiblesse claire ont été reprises, et que les écrans de gestion et les textes déjà convaincants ont été conservés. Cela ne signifie pas que chaque phrase du jeu est nouvelle, ni que les textes contextuels hors de ces modules sont exhaustivement couverts.

## Bilan exhaustif des modules dédiés

**694 clés françaises** sont présentes dans les modules propres à la pègre, au casino et à la fosse aux insectes (avec leur équivalent dans les quatre langues). Le suivi consultable dans `INVENTAIRE_PEGRE_EXHAUSTIF.json` les répartit ainsi :

| État | Clés |
| --- | ---: |
| Approfondies en v0.2.154, conservées telles quelles | 64 |
| Approfondies en v0.2.155, conservées telles quelles | 46 |
| **Nouvellement approfondies en v0.2.156** | **71** |
| Passages plus longs conservés après examen | 62 |
| Textes courts, menus, consignes et données conservés | 451 |
| **Total des clés inventoriées** | **694** |

**Cette livraison modifie exactement 71 clés × 4 langues = 284 valeurs** (FR / EN / ES / HU). Le relevé exact avant/après est dans `AVANT_APRES.json`. Ce sont 71 passages existants, pas 71 événements nouveaux.

## Ce qui a été retravaillé

- **Recrutement, contacts et épreuves d'entrée** : dettes présumées, contradictions devant témoins, défi physique, défi de loyauté, présentation au parrain.
- **Collectes, racket et missions de rue** : personnes qui opposent un refus, protection payée par le joueur, remise de la recette, missions ratées ou sans argent.
- **Violence, sanctions et sortie du réseau** : frapper un protégé, bannissement, séquelles, fuite, traque, tentative contre le chef. Les répliques n'ajoutent pas de victimes ni de témoins obligatoires.
- **Lieux clandestins** : arrière-salle du bar, croupiers et caissiers, dette d'un joueur, fraude, plainte, passage du parrain dans le club, roulette, arrière-salle découverte.
- **Hiérarchie** : rivalité des branches Affaires/Rue, succession, ordres donnés à des membres réels, démissions et refus.
- **Commerce d'eau de mycélium** : livraisons, inspections, refus, arrangements, garanties et relations de travail.

### Exemples français de la v0.2.156

**Mission de collecte — refus :**

> « Tu peux revenir avec tes amis si tu veux. Tu n'auras pas plus de jetons. » Sur le pas d'une porte, un voisin lance : « On vous entend jusqu'au bout de la rue ! » D'autres volets s'ouvrent. Le réseau ne récupérera rien aujourd'hui.

**Visite du parrain au casino :**

> Le croupier se lève à moitié, puis se rassied sur un geste du parrain. « Continue. Je veux voir comment ça marche quand je ne suis pas là. » Les dés repartent. Le serveur évite de croiser son regard.

**Responsabilité confiée à un membre :**

> « Et si je ne trouve pas la personne ? » demande l'agent. « Alors tu me diras que tu ne l'as pas trouvée. » Le travail est confié, mais il faudra encore croiser la cible dans les rues du Bastion.

Les textes sont écrits pour la situation réelle : les phrases ne promettent pas une protection, une récompense, un changement social ou une issue que le moteur ne garantit pas. Les noms dynamiques, macros de genre et sauts de ligne conservés sont contrôlés.

## Contrôles effectués

- **Compilation Tweego 2.1.1 / SugarCube : deux builds identiques**, SHA-256 HTML : `85981c5d31d1540a44d99c545cba3912678049e3680127afe411dcfb266bf73c`.
- **QA général : 6/6** ; **9/9 audits narratifs historiques** ; **8/8 tests de régression d'affichage**.
- **Parité i18n : 51 268 valeurs, 12 817 clés par langue**, ainsi que variables dynamiques et rendu de traductions.
- **167/167 tests ciblés** `underworld|insect`, répartis en trois groupes (56, 56, 55) ; le second groupe a d'abord détecté une phrase française commençant par « Le combat » au lieu de « Vous ». Le texte a été corrigé, le groupe a ensuite réussi. Le journal final du groupe contient le succès ; l'échec initial et sa résolution sont consignés dans la note QA.
- **Audit intégrité source** : 41 fichiers de traduction modifiés ; 8 listes d'autorisation de version dans les audits historiques ; `version.json` ; nouveaux documents d'édition. **Aucun JavaScript de mécanique ni fichier du Conseil modifié**.
- Les ressources hors HTML du ZIP jouable restent identiques à celles de la v0.2.155.

## Limites

La suite **générale de 2 821 tests** n'a pas été entièrement exécutée ; seule la sélection ciblée de 167 est certifiée. Aucun test interactif Chromium, F5 natif ou Android n'a été réussi ni revendiqué. L'appréciation du ton des personnages nécessite toujours une lecture humaine.

## Livrables et reprise

- Archive **source intégrale v0.2.156** — nouvelle base officielle après v0.2.155.
- Archive **jouable v0.2.156** — HTML compilé et 144 ressources.
- Archive **QA v0.2.156** — journaux, inventaire des 694 clés, diff éditorial et contrôles.
- **Kit portable de tests** — Tweego 2.1.1 Linux x64 et formats Story, scripts de compilation et huit régressions d'affichage.
- `SOUPIR_v0.2.156_AVANT_APRES.json` et manifeste SHA-256.

**Étape suivante recommandée : le Conseil.** Repartir exclusivement du ZIP de source complète v0.2.156, préserver intégralement cette passe pègre, relire les personnalités des conseillers, leurs coalitions et conséquences, sans toucher aux mécaniques.
