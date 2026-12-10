# SOUPIR: The Bastion — v0.3.18 : résultats d'action et événements dans le bon ordre

**Base :** source complète officielle v0.3.17. **Date :** 19 novembre 2026.

## Règle de jeu inchangée ; présentation transformée

Désormais, un bouton d'action ne peut plus faire disparaître son résultat narratif ou économique derrière un rafraîchissement du quartier, une fermeture de lieu ou un événement ambiant. Le résultat traduit est photographié une fois, affiché dans une fenêtre standard `GameModal`, puis marqué *lu* à la fermeture réelle de la fenêtre. La sélection et l'ouverture de l'événement public ambiant éventuellement généré par ce temps d'action attendent cet acquittement. La transaction ne relance jamais le bouton : ni mise au casino, ni argent, ni temps, ni réputation ne sont calculés une seconde fois.

La file `WorldState.section("actionResultState318")` mémorise exclusivement les informations d'affichage (clé traduite, valeurs, texte final, titre, tonalité, indice de découverte) et l'état d'acquittement ; elle survit à une transition de passage et prend en charge une réouverture après chargement. Les données de jeu restent dans leurs domaines habituels. Les messages présentés dans la nouvelle fenêtre sont masqués dans les panneaux pour empêcher un doublon. Les simples états, avertissements, conditions d'accès, choix interactifs et scènes scriptées déjà modales ne sont pas requalifiés comme « résultat d'action ».

## Inventaire des 13 quartiers

| ID | Quartier / passages | Retours structurés repris |
|---:|---|---|
| 1 | Entrée et caserne | `entranceBarracks.lastResult`, dossiers de recrutement et actions standard |
| 2 | Cour des expéditions | `expeditionYard.lastResult`, achat/vente reliques, inscription ; fouilles artistiques |
| 3 | Infirmerie | `infirmaryDistrict.lastResult`, soins et incidents quand le résultat est admissible au parcours |
| 4 | Place centrale | `centralSquare.lastResult`, marché, étals ; ventes artistiques et rapports de revendeur |
| 5 | Fosse / ateliers d'insectes | `insectWorks.lastResult`, supervision clandestine via `UnderworldPitManagement079` |
| 6 | Presses mycéliennes | `myceliumWorks.lastResult`, fouille artistique spécifique |
| 7 | Entrepôts | `warehouses.lastResult`, fouille artistique spécifique |
| 8 | Forge / ateliers | `workshops.lastResult`, fouille artistique spécifique et découvertes |
| 9 | Restaurant commun | `communalRestaurant.lastResult`, repas et activités |
| 10 | Bas quartiers et ses lieux | `lowerDistrict.lastResult`, travail, vente, bar, soins, recherche, pègre ; atelier artistique |
| 11 | Maison du Conseil | `councilHouse.lastResult`, politique, décisions civiques, coalitions, bibliothèque/formation |
| 12 | Maison de l'Assemblée | `assemblyHouse.lastResult`, ordres et retour de missions clandestines `secret.orders.fieldResult` |
| 13 | Haut quartier et casino | `upperDistrict.lastResult`, `gaming.lastResult`, actions de portes et pari final avant 02:00 |

Couverture supplémentaire : logement (`housing`/`playerHousing`), retours médicaux/consommations déjà traduits et rapports spéciaux d'art. L'ancienne fenêtre de réponse des scènes d'expédition reste telle quelle : elle a des choix et un verrouillage propres à l'histoire.

## Points particuliers préservés

- **Casino** : une mise effectuée à 01:30 est résolue à 02:00. Le solde n'est mouvementé qu'une fois. La fenêtre rappelle le gain ou la perte, même si le passage de jeu ferme pendant le renouvellement de la page.
- **Événements** : `ContextEvents.flushDeferred247` et `openPending` ne déclenchent plus un événement public tant qu'un résultat doit être lu. Dès que la file est vide, l'événement suit le circuit historique sans nouveau jet de pari.
- **Navigation** : `clearPassageFeedback139` enregistre un dernier résultat avant de nettoyer la présentation d'un lieu quitté ; `:passagedisplay.action318` restaure la fenêtre si besoin.
- **Atelier / réserves / revendeur** : le texte de vente est conservé et le témoignage du vendeur est appris uniquement à la présentation visible de la nouvelle fenêtre, comme auparavant.
- **Bibliothèque/formation** : le compte rendu de compétences et l'éventuelle blessure figurent dans le même résultat modal.
- **Mémoire** : les retours qui n'écrivaient pas de fait dans `EventLedger` restent de simples présentations ; aucune anecdote fictive supplémentaire n'est ajoutée à la chronique.
- **Langues** : titres de fenêtre FR/EN/ES/HU ; textes d'action existants réutilisés sans traduction artificielle.

## QA de sortie

- Tweego 2.1.1 / SugarCube : compilation depuis `src`, répétée deux fois à SHA-256 identique.
- Manifest JavaScript : 563 modules ; ressources : 103/103.
- Suite Node : 2 883 assertions sur 16 tranches indépendantes, sans échec (relancée après la passe de conservation du journal).
- Chromium : 9 parcours ciblés, dont `action318` (pari, événement différé, action de quartier, fouille sans doublon et changement de passage avec modal encore non fermé), `ui317` (fermetures mobiles), `gaming085`, `art141`, `civic088`, `politics099`, `map133`, `pitops`, `salvage131`.
- i18n : 12 992 clés × 4 langues = 51 968 valeurs, placeholders validés.
- Droits audio : 68/68 pistes vérifiées, 0 blocage au précontrôle commercial. Aucun son, aucune image, aucun roman modifié par cette passe.

**Limites :** les parcours Chromium utilisent un contexte de stockage simulé car le navigateur isolé ne peut pas ouvrir directement le site local dans cet environnement. Un aller-retour réel F5/IndexedDB, un ancien fichier de sauvegarde fourni par un joueur, et les tests physiques Android/WebView restent à effectuer dans leurs environnements réels. La suite Node ne parcourt pas chaque bouton sous chaque état possible. Cette passe ne prétend pas réécrire les fenêtres scénarisées interactives, déjà présentes.
