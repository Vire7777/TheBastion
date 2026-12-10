# SOUPIR: The Bastion — v0.3.45 CANDIDATE

**Source unique :** `SOUPIR_The_Bastion_src_v0.3.44_CANDIDAT.zip`, SHA-256 `b89c126d6b92ea061e4327276d79d0ed4ebce6024a942cbc211ab9b6abb03c7b` ; archive originale non modifiée.

## Révision des trois profils de compétences des expéditions

La liste « Compétences utiles » est construite à partir des données du manifeste. **Ces compétences alimentent également la résolution d'inscription du joueur** (pondérées de 5 à 1 dans l'ordre). Les nouvelles valeurs sont :

| Mission | Profil de compétences primaires dans le jeu |
|---|---|
| Collecte de rondes (`rondeHarvest`) | Mycologie, Survie, Agilité, Volonté |
| Convoi de ravitaillement (`supplyRun`) | Orientation, Survie, Mécanique, Préservation |
| Fouille des ruines de l’Avant-Monde (`salvageSweep`) | Récupération, Combat, Orientation, Survie, Estimation |

- **Collecte de rondes :** Combat retiré. Les dangers de l'expédition existent toujours et peuvent appeler une action défensive ponctuelle ; ces réponses ne sont pas des compétences d'inscription.
- **Ravitaillement :** Combat retiré ; Artisanat remplacé par Préservation. La mécanique du véhicule demeure une compétence centrale.
- **Ruines :** Instinct remplacé par Combat ; Artisanat remplacé par Estimation.

**Précision sur les données historiques :** le manifeste des ruines possède depuis les versions précédentes une sixième entrée `strength` (Force), non affichée et non utilisée par la résolution d'inscription parce que les deux systèmes prennent les cinq premières compétences. Cette entrée a été préservée pour ne pas élargir la demande ; aucune compétence ne lui est ajoutée dans le gameplay.

Les définitions des manifestes sont chargées dynamiquement à partir de leur identifiant. Les expéditions déjà inscrites dans une ancienne sauvegarde lisent donc le nouveau profil lors de leur prochain affichage/évaluation ; les noms d'expédition, dates, équipages, risques, salaires et récompenses ne sont pas modifiés.

## Limites du changement

Aucune modification des scripts d'incidents, des choix de terrain, de la probabilité de réussite des expéditions PNJ, des rencontres, de la composition des équipages, du calendrier, des coûts, du Conseil, des Living Stories ni de l'économie. La nouvelle répartition des compétences **modifie les chances d'inscription** de façon voulue.

## Changements de fichiers

- `src/javascript/85-expedition-yard/10-expedition-yard-data.js` — trois tableaux `MANIFESTS[].skills`.
- `src/tests/suites/expeditions.test.mjs` — nouveau test déterminant que les listes FR et les pondérations d'inscription correspondent aux nouvelles données et que les anciennes entrées sont relues dynamiquement.
- `src/tests/browser-expedition-skills-345.mjs` — vérification des cartes HTML réelles, trois manifestes × quatre langues = 12 contrôles.
- `src/tests/browser-blur-default-344.mjs` — banc de régression rendu compatible avec le numéro de version actuel (sans changement de flou).
- `src/version.json` — v0.3.45.
- Notes de livraison, QA et banc de test mis à jour.

Voir `RELEASE_QA_v0.3.45.md` pour le détail des tests et les limites.

**Statut : CANDIDATE.** La suite complète des 2 903 tests Node, les sauvegardes anciennes réelles et Android physique restent à rejouer. Le P1 indépendant sur la confiscation des lots d'eau de mycélium demeure non corrigé.
