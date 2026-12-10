# SOUPIR: The Bastion — QA v0.2.000

## Environnement

- Node.js v22.16.0, Tweego 2.1.1, Chromium headless via CDP sur document `about:blank` (HTTP localhost potentiellement bloqué).
- Reconstruction réelle du bundle déterministe et du HTML SugarCube 2.30.
- Les tests navigateur isolés utilisent une simulation explicite du stockage et des substitutions de médias lourds **uniquement dans le banc de test**, jamais dans le ZIP source officiel.

## Contrôles exécutés

- Validation de la bibliothèque originale (3 romans EN, 44 chapitres, six références auteur), manifestes et validateur JavaScript : réussis.
- Bundle **368 modules JavaScript** et 57 ressources obligatoires ; compilation complète Tweego : réussie.
- Tests Node spécialisés v200 : 12/12 réussis. Sélection historique de migration, sérialisation et casting ajustée à la population 180 : 3/3 réussis. Les anciennes assertions strictes `130` ont été adaptées sans retirer les vérifications de protection, d'intégrité, de casting ou de persistance.
- Chromium CDP v248 ciblé réutilisé avec version attendue v200 : réussi (conversations réelles croisées, modales, doubles clics, sauvegarde/restauration isolée).
- Chromium smoke complet : réussi après adaptation de deux hypothèses du banc historique (effectif de 130 remplacé par 180 ; choix d’un interlocuteur réellement disponible pour le test du don). Aucun assouplissement du gameplay. Couvertures et livres, langues, grands systèmes, enquête, économie, inventaire, interface mobile.
- Campagne de démographie « monde social » 45 jours graine `burner200-W1` : réussie. Six Listes, **39 départs**, 14 familles arrivées (38 personnes), **0 écart démographique**, **0 formateur disparu**, aucune identité dupliquée, 30/20/130 au départ et 29/20/130 au jour 45.
- Campagne « monde social » 58 jours graine `burner200-W1` : réussie. Huit Listes, **49 départs**, 17 familles (48 personnes), 0 écart de bande, 0 formateur disparu ; 30/19/130 au jour 58. Les chiffres de 45 et 58 jours sont des trajectoires autonomes du monde avec vrais `WorldTimeHooks`, **pas** des parties de survie jouées pendant 45/58 jours dans Chromium.
- Contrôle statistique de 150 demandes hebdomadaires (sans exécution d'un monde de 150 semaines) : pression basse moyennes 1,91/1,37/1,03, tension neutre 2,91/2,20/1,80, tension élevée 3,91/3,20/2,80 (enfants/ados/adultes). La variabilité existe ; ce sont des demandes, pas une garantie de captifs effectivement disponibles.

## Limites et contrôles non conclusifs

- **Suite Node exhaustive non validée** : 1 187 tests connus au point de livraison. L'exécution en lots a dépassé les limites de temps ; certains anciens tests supposaient `130` habitants (voir journaux et correctifs). Les passages ciblés ci-dessus ont été rejoués avec succès, **pas** la suite complète de 32 lots après correction.
- Campagnes « monde social » de **60 et 120 jours** tentées, mais interrompues par des délais d'exécution dans cet environnement. Ne pas les présenter comme complètes. Dernier parcours continu intégral vérifié : 58 jours.
- La sauvegarde SugarCube avec stockage réinjecté en Chromium isolé est testée. Un véritable rafraîchissement `F5` sur origine HTTP avec `localStorage` natif ne l'est pas.
- Le rendement technique à 180 PNJ et sur des mondes de plusieurs mois reste à profiler. Les tests d'intégration des nouveaux menus de Liste et des pétitions ont été exercés au niveau Node et du modèle, pas entièrement en véritables clics utilisateur Chromium dédiés.
- Aucune APK Android reconstruite ni validée. Les obstacles audio commerciaux de la v249 restent à résoudre indépendamment.

## Régressions essentielles à surveiller

- Présence des 32 formateurs ; castings d'anciennes Living Stories ; postes professionnels vacants et rôle d'admission ; sauvegarde v3 et migration d'anciens mondes ; cohérence secrète/public du `EventLedger`; persistance de la Liste et contrôle des doubles clics de pétitions.
- Les trois seuils sont préservés par la sélection des Brûleurs ; ils ne suppriment pas les conséquences d'autres accidents ni n'engendrent de résurrections.

Les scripts, sorties JSON et journaux disponibles sont fournis séparément dans le ZIP QA. Les tests complets non conclusifs sont explicitement exclus des assertions « réussi ».
