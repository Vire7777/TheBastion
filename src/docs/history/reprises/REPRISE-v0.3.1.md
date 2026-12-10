# SOUPIR: The Bastion — v0.3.1 — Atelier des artistes

Base: archive intégrale **v0.3.0**, conservée sans altération. Cette livraison cible exclusivement l'atelier des artistes, son inventaire et ses circuits de vente.

## Changements

1. La page principale de l'atelier collectif présente **deux boutons autonomes** : « Réserve commune » et « Travailler à ses œuvres ». La première fenêtre gère les dons, retraits et incidents ; la seconde présente les recettes et les créations.
2. À l'écran des recettes, chaque composant affiche le nombre de pièces réellement présentes dans la réserve commune : blanc/gris (0), rouge (1–2), jaune (3–4), vert (5+). Le nombre ne comprend pas l'inventaire personnel.
3. Toute œuvre fabriquée est désormais un **objet unique et visible** dans l'inventaire transporté, en plus de son enregistrement artistique permanent. Elle est physiquement retirée de cet inventaire lorsque le revendeur ou l'étal la reçoit, et rendue en cas de retour de vente.
4. Si le sac n'a pas de place après consommation des ingrédients, l'œuvre est placée dans la **réserve commune existante**, sous réserve de capacité. Si les deux emplacements sont pleins, l'action de fabrication est empêchée avant toute consommation.
5. Ce dépôt compte comme **un don ordinaire** : +1 au solde de contribution. Un retrait ultérieur enlève **une unité** du solde et compense donc exactement le dépôt. Le système de respect existant, ses seuils, ses plafonds et ses exclusions restent inchangés. Aucune exception spéciale ou seconde comptabilité n'a été introduite.
6. Une migration ponctuelle transforme les œuvres « en possession » des sauvegardes v0.3.0 en véritables objets sans créer de copie à chaque accès.
7. Tous les libellés nouveaux et les indications de stock existent en **FR, EN, ES et HU**.

## Garanties

- Pas de modification des recettes, ingrédients, tarifs, délais, probabilités, carrières, acteurs, événements narratifs, conditions de vente ni du registre de réputation du collectif.
- Pas de duplication de pièces lors des transferts sac ↔ réserve ↔ revendeur ↔ étal ; un objet d'art ne peut pas être retiré par la suppression générique de l'inventaire.
- La réserve conserve son plafond de **48 pièces**, y compris lorsqu'elle contient des œuvres.
- L'éventuel retour d'une œuvre invendue ne peut pas la faire disparaître si le sac et la réserve sont tous deux pleins : cet ancien objet reste exceptionnellement dans le sac (surcapacité) jusqu'au prochain rangement.
- Le stockage et les revenus restent intégrés aux champs de sauvegarde existants, avec un marqueur de migration limité à la section de carrière artistique.

## Vérifications

- Tests Node ciblés : v107, v108, v117, v122, v139 — **62/62**.
- Tests Chromium isolés `art139` et `art141` : **2/2** sur le build v0.3.1.
- Validation JavaScript et contraintes d'architecture : **563 modules valides**, zéro erreur de syntaxe ou de clé de traduction en double.
- Compilation Tweego 2.1.1/SugarCube réussie ; tous les composants de l'atelier sont intégrés au HTML.

La grande suite de tests et le retour F5 natif/Android physique ne sont pas déclarés validés. La v0.3.0 reste la précédente base officielle ; cette livraison est une **v0.3.1 candidate** à valider dans le jeu.
