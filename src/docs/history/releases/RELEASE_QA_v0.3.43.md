# QA — SOUPIR: The Bastion v0.3.43 CANDIDATE

## Reproduction avant modification

À 18 h, `ExpeditionYard.isOpen()` est vrai en l'absence d'incident. Après `SerialKiller.closeVenueToday("expeditionYard")`, la v0.3.42 ne rend plus `expedition.group.manifests`. Le nouveau test automatisé a échoué sur la source d'origine avec `Missing visible closure section expedition.group.manifests` (journal `closure_before.log`).

## Résultats sur la v0.3.43

- Test de régression Node dédié : **1/1 PASS** après correction.
- Tests Node ciblés (expéditions, tueur, Brûleurs, récupération artistique) : **70/70 PASS**.
- Suite générale Node : **2 902 tests enregistrés**. Exécution multi-segments interrompue après délai global ; **4/16 segments terminés, 728/728 tests PASS** ; les 12 autres ne sont **pas validés**. Ne pas annoncer 2 902/2 902.
- Chromium (jeu compilé) : **PASS** à 18 h, avec le panneau de fermeture, 6 sections visibles, 3 boutons de consultation actifs, 7 expéditions affichées et 7 inscriptions grisées ; réouverture constatée au jour suivant.
- Chromium : **11/11 contrôles du menu latéral** conservés (v0.3.42).
- Chromium : contrôle **PASS** des fouilles du dépôt, dont 15 minutes débitées sans création de monnaie.
- Traductions : **52 856 valeurs, 13 214 clés dans 4 langues**, parité et paramètres de substitution PASS.
- Validation JavaScript : **570 modules**, zéro erreur de syntaxe, zéro conflit de manifeste ou de dépendance.
- Ressources runtime : **103/103** ; audit audio commercial **68/68 licences documentées** ; préflight livres et routes d'événements PASS.
- Tweego 2.1.1 : **deux compilations identiques** (SHA de l'HTML à reporter dans le manifeste).

## Scénarios principaux du test Chromium

1. À 18 h sans incident : les listes, activités, commerces et informations sur le tribut sont affichés.
2. Fermeture exceptionnelle du même jour : message et nouvelle activité « enquête » visibles, tous les encarts consultatifs restent affichés ; aucun travail, échange de matériaux ou enrôlement permis.
3. Ouverture réelle du tableau : sept fiches consultables, boutons d'inscription désactivés.
4. Le lendemain à 18 h : fermeture levée, heures d'ouverture restaurées, affichage des sections maintenu.

## Limites explicites

La suite complète Node n'est pas validée ; de véritables sauvegardes historiques et un Android physique ne sont pas testés. Le P1 de confiscation des lots de mycélium reste ouvert. Aucun changement d'économie, de probabilités d'expédition, de narration longue, ni du système du tueur en série.
