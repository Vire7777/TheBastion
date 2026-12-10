# SOUPIR: The Bastion — v0.3.14

**Date:** 18 novembre 2026. **Base:** archive source complète v0.3.13 candidate.

## Conseils et information politique

- Nouvelle lecture des avis institutionnels **déjà publiés** dans la Maison du Conseil : jusqu'à six informations publiques récentes (y compris annonces des votes de présidence et pétitions collectives), sans divulguer les témoignages confidentiels ou les personnes qui ont saisi le Conseil.
- Nouveau calendrier lisible des permanences des membres en fonction de leur siège et du vrai planning hebdomadaire. L'affichage indique les dates et rappelle que blessures, absences et obligations professionnelles peuvent les empêcher d'être présents.
- À propos de la présidence, les règles d'appuis/coalitions sont désormais expliquées au joueur ; aucune valeur du calcul électoral n'est modifiée.

## Pègre et traque après exil

- La possibilité de rencontrer le parrain au Registre de cuivre devient apprenable. Une rumeur oriente les personnages peu compétents ; Observation ou connaissance de la rue suffisent pour obtenir la date potentielle de la prochaine soirée, sans rendre cette visite garantie.
- Le résultat d'une filature ou attaque au tripot apparaît sur le **panneau du tripot** plutôt que de surgir plus tard sur la page des Hauts Quartiers.
- Pas de changement des horaires réels du parrain ou des probabilités de réussite.

## Textes, langue, vie privée et interactions

- Accords numériques corrigés sur « 1 token », « 1 ficha » et « 1 ration » ; le correctif préexistant « 1 jeton » reste actif.
- Gabarits politiques FR « Vous parlez de {axis} » remplacés par « Vous abordez {axis} », ce qui évite « de le/de les ».
- Journal bêta : anonymisation des chemins Windows et UNC contenant des espaces, y compris certaines formes `file://` ; aucun nom local n'est envoyé automatiquement.
- Question du colporteur au sujet des reliques : la réponse apparaît dès le premier clic plutôt que d'essayer d'ouvrir une seconde fenêtre modale verrouillée.
- Empreinte de `intro.webp` corrigée dans le registre d'attribution et ajout de celle de la demeure du parrain. La **provenance humaine de ces images** doit rester vérifiée avant toute publication ; une empreinte ne prouve pas une licence.

## Tests et compilation

- Correction de plusieurs tests qui exigeaient des anciens comportements voulus supprimés : probabilités de gain affichées au casino, numérotation de passages figée à 84, dates narratives obsolètes, répétitions de paramètres textuels indépendantes de la langue, anciennes ponctuations.
- Smoke navigateur v220 : attend l'achèvement réel de la suppression durable asynchrone d'une sauvegarde, sans modifier le mécanisme de sauvegarde.
- Smoke navigateur pègre : reconnaît le bouton actuel d'entrée à la demeure.
- Ajout de `tests/regressions/audit-visibility-v0314.mjs` : 8 tests ciblés sur information publique, permanences, coalitions, filature, destination des résultats, pluriels et anonymisation Windows.

## Validation effectuée sur la candidate

- Tweego 2.1.1 / SugarCube : build intégral réussi ; 563 fichiers JavaScript valides ; 103 ressources embarquées ; 68 licences sonores enregistrées.
- QA gate : 6/6 contrôles réussis.
- Nouveaux tests de régression : 8/8 réussis.
- v126 : 11/11 tests réussis ; passages uniques : 1/1 ; colporteur : 5/5.
- Chromium sur HTML compilé : parcours `politics096`, `politics099`, `venues` réussis.
- **Non certifié :** suite Node générale (2 870 tests), parcours navigateur total, tests Android natifs, campagnes longues.

## Travaux restant ouverts

- Vérifier l'ensemble des anciens tests et les autres parcours Chromium, puis refaire le QA complet en 16 fragments.
- Relecture éditoriale de longueur/tics/accords non couverts par les correctifs ciblés ; harmoniser les 4 langues avec des relecteurs natifs.
- Comparer les prochaines ventes d'art/flux économiques et la jouabilité des coalitions et Living Stories sur des simulations longues.
- Motifs de désactivation encore absents sur certaines interfaces ; diverses traductions médicales historiques et textes de colportage.
- Absences des conseillers annoncés (le calendrier donne les créneaux, pas la garantie de présence).
