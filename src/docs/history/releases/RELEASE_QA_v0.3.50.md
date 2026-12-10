# RAPPORT — Bestiaire transversal et contrat d’expéditions v0.3.50

**Base :** `SOUPIR_The_Bastion_src_v0.3.49_CANDIDAT.zip` (SHA-256 `45918f132820a2371f18f87c84bb67aa6009203f7446374f973a3f513d3570bf`). **Date :** 22 novembre 2026.

## Livrable documentaire

Le dossier `src/reference/bestiary/` contient :

- `BESTIAIRE_SOUPIR_HAVEN_EXPEDITIONS.md` : **15 fiches**, avec source littéraire, habitat, description, mécanique confirmée, contraintes de rédaction et questions à l’auteur.
- `bestiaire-expeditions-reference.json` : les neuf fiches Haven sont reproduites sans transformation, séparées de six profils canoniques déjà documentés dans The Bastion.
- `README.md` : priorité des sources et mode d’emploi.

Le mémo historique `src/docs/history/notes-techniques/BESTIAIRE-TRANSVERSAL-SOUPIR-HAVEN.md` a reçu un renvoi vers la synthèse enrichie ; l’original reste intact à l’exception de cet appendice. Le registre exécutable `setup.Canon` et `setup.HavenEcology041` ne sont **pas** modifiés.

## Vérification des sources

La dernière archive FULL d’Haven retrouvée dans les travaux antérieurs est `Soupir_In_Search_Of_Haven_FULL_v0.0.160(1).zip`. Son dossier analytique et les extraits Godot étaient déjà dans Bastion. La version originale autonome n’a pas été disponible pendant cette reprise, mais le JSON d’audit, les scripts `terrain_definitions.gd`, `resource_definitions.gd`, `game_state.gd`, `crafting_definitions.gd`, `event_definitions.gd` et les trois images conservées ont été examinés. Les trois romans FR en DOCX ont également été ouverts pour les descriptions de Crocheuses, Mange-Douce, Cendriers, Verriers et Ignifères. Ne pas appeler ces fiches une nouvelle version du canon des romans.

Résultats factuels remarquables : Criquets aux ailes dentelées → pertes de nourriture sous exposition prolongée ; Mange-Fer → pertes d’objets métalliques ; Cendriers → camouflage et morsure douloureuse attestés dans SOUPIR III. Vipère de suie, Frelons-fumée, Fleurs de verre, Tisseurs gris → identification/habitats, mais pas biologie détaillée dans les extraits. Poche-Noire et Broutemousse sont codés comme ressources, malgré des illustrations organiques/animales.

## Choix de conception actés dans le document (non implémentés)

- **`navigation` / Orientation seule :** contours de la carte à 1, 2, 3, 4 ou 5 cases selon niveau ; pas les rencontres ni les ressources ; les autres compétences n’agissent que dans les événements et décisions.
- **Rondes non renouvelables :** pas de seconde récolte lors d’une revisite de case ; même principe pour tout butin fini.
- **Difficulté :** un danger majeur reste possible sur une carte facile, moins fréquent en moyenne.

**Aucun mini-jeu n’est modifié par cette v0.3.50 ;** il s’agit de préparer sa refonte de manière documentée.

## Contrôles terminés

- Validation des 15 fiches et 9 entrées Haven inchangées : PASS (`src/tests/verify-bestiary-reference-350.mjs`).
- Manifest JavaScript : 571 modules, 103 assets, 0 anomalie : PASS.
- Contrôle des traductions : 52 856 chaînes / 4 langues : PASS.
- Tests Node ciblés sur le canon : 13/13 PASS ; 2 921 tests potentiels, **suite intégrale non relancée**.
- Tweego 2.1.1 : deux compilations identiques SHA-256 `a1b3263677719b4f53b677d692a52cbc05a5cf952739e7d71068539b83382a2c`.
- Chromium : laboratoire TEST, huit missions, carte, choix cachés, secours, aller/livraison/retour, isolation de la sauvegarde : PASS.
- Comparaison aux sources v0.3.49 : modules de jeu, romans, actifs et bestiaire Haven original inchangés.

## Questions ouvertes pour l’auteur

Pour rédiger des rencontres fidèles, il faudrait préciser la morphologie et les actions possibles des **Tisseurs gris, Fleurs de verre, Frelons-fumée, Vipère de suie et Mange-Fer**. Pour **Broutemousse et Poche-Noire**, confirmer leur nature biologique et si ce sont des organismes que le joueur peut observer vivants. Ces questions ne bloquent pas l’usage des espèces déjà documentées.
