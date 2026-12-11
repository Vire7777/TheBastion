# SOUPIR: The Bastion — Réintégration des outils professionnels (v0.3.32 candidate)

**Socle :** sources intégrales v0.3.31 candidate, sans changement des recettes de construction, des 8 composants d’art, des 10 reliques et des 10 consommables.

## Règle commune

- Les 6 emplacements vestimentaires conservent chacun leurs deux niveaux. **Un seul outil actif** à la fois dans l’emplacement `tool`.
- Chaque outil donne exactement **2 points temporaires** : soit +2 à une compétence, soit +1 à deux compétences réelles.
- Le bonus n’accorde aucun point de progression ni XP et disparaît immédiatement à l’équipement d’un autre outil ou au retrait.
- Le personnage peut utiliser l’outil hors du métier associé : c’est sa compétence qui est modifiée, pas le titre de son emploi.
- Si la compétence de base est à 5, un outil peut la porter temporairement à 6 ou 7 (maîtrise conservée à 5 pour l’apprentissage).
- Les objets restent échangeables, vendables et offrables. Les outils vendus au marché ont un stock variable ; les outils d’atelier passent par commande.

## 26 parcours professionnels

| Parcours | Outil actif (nom FR en jeu) | Bonus de compétence | Approvisionnement |
|---|---|---|---|
| Marchand salarié | une loupe rayée | +1 Estimation ; +1 Commerce | Marché central |
| Coursier | un plan de ruelles couvert de ratures | +2 Orientation | Marché central |
| Forgeron | un marteau de forge compact | +2 Travail du métal | Commande à l’atelier |
| Réparateur | une trousse compacte d’outils | +1 Mécanique ; +1 Artisanat | Commande à l’atelier |
| Éleveur d’insectes | une pince émoussée pour manipuler les insectes | +2 Piégeage et collecte | Commande à l’atelier |
| Ouvrier aux presses de mycélium | un jeu de petites cuillères doseuses | +1 Mycologie ; +1 Artisanat | Commande à l’atelier |
| Découpeur de Rondes | un couteau de coupe recourbé | +1 Piégeage et collecte ; +1 Agilité | Marché central |
| Cuisinier du restaurant | un couteau à dépecer usé | +1 Cuisine ; +1 Conservation alimentaire | Commande à l’atelier |
| Responsable des réserves | une petite pochette cirée | +1 Conservation alimentaire ; +1 Observation | Marché central |
| Manutentionnaire | Rouleau de corde | +1 Force ; +1 Endurance | Marché central |
| Magasinier | un nécessaire d’écriture cabossé | +1 Observation ; +1 Estimation | Marché central |
| Soignant | une trousse de soins au cuir craquelé | +1 Médecine ; +1 Empathie | Commande à l’atelier |
| Pharmacien | deux fioles de médicament vides | +2 Pharmacologie | Commande à l’atelier |
| Garde | une courte matraque de bois | +2 Combat | Marché central |
| Inspecteur du Conseil | un mince carnet scellé | +1 Observation ; +1 Raisonnement | Commande à l’atelier |
| Artiste récupérateur | un carnet de croquis relié de tissu | +1 Artisanat ; +1 Estimation | Commande à l’atelier |
| Marchand indépendant | un petit carnet de comptes aux pages grasses | +1 Commerce ; +1 Persuasion | Marché central |
| Expéditionnaire | un briquet à silex | +1 Survie ; +1 Maîtrise du feu | Marché central |
| Pègre : livraison | une bobine de cordelette fine | +1 Discrétion ; +1 Débrouillardise | Marché central |
| Pègre : recouvrement | un registre de dettes marqué d’encoches | +1 Débrouillardise ; +1 Intimidation | Marché central |
| Pègre : protection | un couteau pliant | +1 Combat ; +1 Intimidation | Marché central |
| Pègre : collecte spécialisée | un insigne de collecte terni à force d’être montré | +1 Intimidation ; +1 Persuasion | Marché central |
| Pègre : eau de mycélium | une fiole doseuse à l’étiquette effacée | +1 Pharmacologie ; +1 Débrouillardise | Commande à l’atelier |
| Conseiller et carrière politique | un porte-notes couvert d’arguments repris à la marge | +1 Éloquence ; +1 Persuasion | Commande à l’atelier |
| Pègre : gestion des jeux | deux dés aux angles discrètement retravaillés | +1 Estimation ; +1 Débrouillardise | Marché central |
| Pègre : gestion de la fosse | une petite cage grillagée aux charnières grinçantes | +1 Piégeage et collecte ; +1 Commerce | Commande à l’atelier |

## Activité supplémentaire : cambriolage

Pour les cambriolages de la pègre, **un petit pied-de-biche** apporte **+1 Furtivité et +1 Agilité**, deux compétences réellement utilisées lors de la tentative d’effraction.

## Compatibilité avec les sauvegardes

- Les identifiants historiques (pied-de-biche, couteau pliant, etc.) sont restaurés : pas de réinitialisation des personnages qui en possèdent encore une copie.
- L’ancien `repairKit`, second niveau d’outil désormais supprimé, est converti vers `toolRoll` dans les sacs et les équipements. La conversion est répétable sans double crédit.
- Les opérations de la forge qui attribuaient un ancien nécessaire de réparation donnent désormais une trousse d’outils conservée.
- La classification sociale et la liste des matériaux de chantier sont inchangées.

## Tests et limites

- Régression dédiée : les 26 parcours sont couverts, les 27 outils donnent exactement +2 au total, un seul est actif, les bonus sont réellement appelés par les carrières et le système de combat, et les anciennes sauvegardes migrent.
- Les traductions EN/FR/ES/HU et descriptions contextualisées sont validées.
- À compléter/relire avec les journaux QA définitifs pour les scénarios Chromium et la suite de régression globale.
- Une baisse du risque d’accident qui était anciennement propre aux deux kits de réparation a été retirée : les outils professionnels donnent désormais les bonus de compétences plutôt qu’un bonus de protection distinct.
- Aucune validation sur vrai téléphone Android ni sur sauvegarde communautaire.
