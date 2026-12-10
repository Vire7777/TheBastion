# SOUPIR: The Bastion — réécriture contextuelle v0.2.152

Base complète : v0.2.151. Reprise du 17 novembre 2026.

## Portée

Les 80 événements qui restaient à examiner ont été parcourus dans l'ordre du registre, avec une sauvegarde persistante après chacun : 80 relus, 0 passés avec motif. Les 24 autres événements étaient déjà traités ou renvoient aux histoires persistantes précédemment relues.

Parmi les événements de cette reprise, 78 comportent des textes modifiés et 2 ont été relus puis intégralement conservés. Les passages déjà naturels ou explicitement approuvés ne sont pas réécrits par principe.

Le registre contient 104 définitions. La révision actuelle modifie 646 clés distinctes, soit 2189 valeurs localisées. Les quatre langues FR, EN, ES et HU sont conservées. Une clé relue peut être préservée si son texte fonctionne déjà ; les clés communes à plusieurs événements ne sont comptées qu'une fois dans le total distinct.

## Choix d'écriture

Les scènes montrent les gestes, hésitations, désaccords et réactions des personnes. Les conclusions qui dictaient une morale ou résumaient un résultat abstrait ont été reprises. Le ton sombre, les choix peu généreux et les issues désagréables restent possibles. Aucun dialogue supplémentaire n'est ajouté pour allonger artificiellement une scène.

Les passages déjà validés de v142 et les éditions v149–151 sont protégés. Les montants, conditions, conséquences et fils narratifs restent ceux du jeu. 15 correctif(s) d'affichage explicitement documenté(s) dans DISPLAY_FIXES.json réparent des variables de texte manquantes ; ils ne modifient aucun calcul ni règle.

## Traçabilité

PROGRESSION.json donne l'ordre et le statut de chaque événement. events/ contient les textes avant/après, les clés relues et les notes de chaque sauvegarde. AVANT_APRES.json agrège les différences finales par clé. COUVERTURE_CONTEXTUELLE.json recense les 104 définitions. Les corrections de seconde lecture figurent dans les champs amendments.

## Observations techniques conservées

La lecture du code a relevé les comportements préexistants suivants. Les modules concernés correspondaient à la base v151 au moment du constat. Les règles restent inchangées pour ces points ; les preuves de lecture figurent dans OBSERVATIONS_MOTEUR.json.

- Dons spontanés des habitants : grantNeed ignore le refus d’ajout de l’inventaire plein et peut annoncer un don sans objet ajouté ; il peut aussi changer de ressource de secours sans renvoyer ce type aux libellés. Ces deux écarts préexistants sont constatés dans le code, sans reproduction ciblée ni correction mécanique dans cette version. Les formulations n’ajoutent aucune promesse de rangement.
- L’approche spontanée ne transmet pas echoId à sa branche de suivi social, qui se ferme alors. Les mêmes répliques restent utilisées dans les conversations ordinaires avec les PNJ.
- Lors du rite, la consommation sélectionne par défaut le premier lot porté. En présence d’un stock antérieur, cette dose peut différer de celle qui vient d’être offerte ; la qualité affichée décrit la coupe proposée.


## Détail des événements

| # | Événement | Décision | Clés relues | Clés modifiées | Textes modifiés |
|---:|---|---|---:|---:|---:|
| 1 | `arc_ignifere_forge_followup` | Réécrit | 17 | 16 | 64 |
| 2 | `arc_locker47` | Réécrit | 9 | 6 | 24 |
| 3 | `arc_locker47_market` | Réécrit | 7 | 5 | 20 |
| 4 | `arc_locker47_owner` | Réécrit | 8 | 7 | 28 |
| 5 | `arc_small_debt` | Réécrit | 7 | 4 | 16 |
| 6 | `arc_small_debt_repay` | Réécrit | 7 | 4 | 16 |
| 7 | `arc_small_debt_shark` | Réécrit | 7 | 6 | 24 |
| 8 | `assembly_nervous_young_priest` | Réécrit | 57 | 29 | 113 |
| 9 | `barracks_bench_scrap` | Réécrit | 12 | 11 | 38 |
| 10 | `barracks_desperate_sister` | Réécrit | 14 | 11 | 35 |
| 11 | `barracks_dormitory_smell` | Réécrit | 11 | 9 | 36 |
| 12 | `barracks_guard_provocation` | Réécrit | 10 | 8 | 32 |
| 13 | `barracks_hold_this` | Réécrit | 5 | 3 | 12 |
| 14 | `barracks_mattress_sale` | Réécrit | 9 | 4 | 16 |
| 15 | `barracks_package_return` | Réécrit | 2 | 2 | 8 |
| 16 | `barracks_package_search` | Réécrit | 5 | 5 | 20 |
| 17 | `barracks_soup_scrapings` | Réécrit | 11 | 8 | 32 |
| 18 | `barracks_spilled_bucket` | Réécrit | 8 | 6 | 24 |
| 19 | `barracks_training_bump` | Réécrit | 16 | 8 | 32 |
| 20 | `bastion-hum-shift` | Réécrit | 12 | 6 | 23 |
| 21 | `burner_world_chatter` | Réécrit | 9 | 5 | 15 |
| 22 | `community_public_gathering_040` | Réécrit | 140 | 63 | 206 |
| 23 | `drug_bad_batch` | Réécrit | 6 | 3 | 12 |
| 24 | `drug_debt_collection` | Réécrit | 11 | 5 | 20 |
| 25 | `drug_debt_retaliation` | Réécrit | 12 | 12 | 48 |
| 26 | `drug_hidden_flask` | Réécrit | 5 | 3 | 12 |
| 27 | `drug_infirmary_leak` | Réécrit | 4 | 2 | 8 |
| 28 | `drug_lower_bar_handoff` | Réécrit | 4 | 2 | 6 |
| 29 | `drug_official_resale` | Réécrit | 10 | 3 | 9 |
| 30 | `drug_player_withdrawal_wave` | Réécrit | 11 | 5 | 20 |
| 31 | `drug_press_diversion` | Réécrit | 4 | 2 | 8 |
| 32 | `drug_ritual_invitation` | Réécrit | 7 | 4 | 16 |
| 33 | `drug_street_offer` | Réécrit | 10 | 3 | 7 |
| 34 | `drug_withdrawal_plea` | Réécrit | 10 | 5 | 17 |
| 35 | `everyday_debt_argument` | Réécrit | 11 | 4 | 6 |
| 36 | `expedition_secret_relic_peddler` | Réécrit | 51 | 40 | 118 |
| 37 | `insect_brood_crate_spill` | Réécrit | 7 | 5 | 20 |
| 38 | `investigation_case_aftermath` | Réécrit | 8 | 6 | 18 |
| 39 | `long_bad_tool_batch` | Réécrit | 9 | 6 | 21 |
| 40 | `long_bad_tool_batch_after` | Réécrit | 12 | 6 | 19 |
| 41 | `long_barracks_prisoner` | Réécrit | 9 | 8 | 30 |
| 42 | `long_condemned_housing` | Réécrit | 7 | 5 | 20 |
| 43 | `long_condemned_housing_followup` | Réécrit | 7 | 4 | 16 |
| 44 | `long_dead_worker_wage` | Réécrit | 7 | 5 | 18 |
| 45 | `long_dying_wants_out` | Réécrit | 9 | 6 | 24 |
| 46 | `long_dying_wants_out_after` | Réécrit | 6 | 4 | 16 |
| 47 | `long_flour_sacks` | Réécrit | 9 | 6 | 24 |
| 48 | `long_flour_sacks_news` | Réécrit | 5 | 5 | 20 |
| 49 | `long_hard_expedition_after` | Réécrit | 6 | 3 | 12 |
| 50 | `long_hard_expedition_seat` | Réécrit | 9 | 4 | 13 |
| 51 | `long_infirmary_debt` | Réécrit | 11 | 9 | 28 |
| 52 | `long_price_of_silence` | Réécrit | 10 | 8 | 32 |
| 53 | `long_wrong_door` | Réécrit | 24 | 21 | 59 |
| 54 | `long_wrong_door_after` | Réécrit | 19 | 15 | 47 |
| 55 | `marek_searches_for_station` | Réécrit | 29 | 29 | 102 |
| 56 | `npc_spontaneous_approach` | Réécrit | 116 | 75 | 229 |
| 57 | `resident_public_echo_244` | Réécrit | 12 | 9 | 22 |
| 58 | `serial_assembly_body` | Réécrit | 6 | 4 | 11 |
| 59 | `serial_central_body` | Réécrit | 6 | 2 | 2 |
| 60 | `serial_council_body` | Réécrit | 6 | 3 | 6 |
| 61 | `serial_expedition_body` | Réécrit | 6 | 3 | 7 |
| 62 | `serial_infirmary_body` | Réécrit | 6 | 4 | 9 |
| 63 | `serial_lower_body` | Relu et conservé | 4 | 0 | 0 |
| 64 | `serial_mycelium_body` | Réécrit | 6 | 3 | 10 |
| 65 | `serial_restaurant_body` | Réécrit | 6 | 4 | 9 |
| 66 | `serial_upper_body` | Réécrit | 6 | 3 | 10 |
| 67 | `serial_warehouse_body` | Réécrit | 7 | 5 | 9 |
| 68 | `serial_workshop_body` | Réécrit | 6 | 4 | 7 |
| 69 | `story_missing_crate` | Relu et conservé | 8 | 0 | 0 |
| 70 | `story_newcomer_price` | Réécrit | 7 | 5 | 14 |
| 71 | `upper_empty_room` | Réécrit | 8 | 6 | 22 |
| 72 | `upper_empty_room_return` | Réécrit | 8 | 5 | 18 |
| 73 | `upper_mycelium_wall` | Réécrit | 8 | 3 | 12 |
| 74 | `upper_mycelium_wall_follow` | Réécrit | 7 | 5 | 20 |
| 75 | `upper_notable_son` | Réécrit | 10 | 9 | 30 |
| 76 | `upper_private_dinner` | Réécrit | 10 | 9 | 30 |
| 77 | `upper_private_dinner_announcement` | Réécrit | 9 | 6 | 21 |
| 78 | `weather_ash_shutters` | Réécrit | 5 | 2 | 2 |
| 79 | `weather_front_breaks` | Réécrit | 6 | 2 | 5 |
| 80 | `weather_rain_awning` | Réécrit | 5 | 1 | 4 |
