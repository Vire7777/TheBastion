# SOUPIR: The Bastion — v0.2.126 (11 novembre 2026)

## Correctifs issus de l'audit indépendant v0.2.121 (base de travail v0.2.125)

- **BT1 — Journal bêta borné** à 1 800 actions et 120 bilans quotidiens par branche. Élagage des blocs les plus anciens y compris au chargement d'une sauvegarde plus ancienne. Décompte des entrées supprimées dans l'export ZIP, bouton d'effacement volontaire, avertissement local au démarrage, information sur les choix intimes et anonymisation renforcée des chemins dans les erreurs. Journal toujours ON par défaut, toujours présent dans les sauvegardes.
- **ST1 — Ventes ordinaires** : aucun jeton n'est créé à l'étal du joueur. Les jetons sont réellement débités du portefeuille d'un acheteur PNJ vivant et solvable, puis crédités au joueur. L'objet reste invendu en cas de fonds insuffisants. Une offre devenue insolvable ne bloque pas le marché.
- **G18 — Présence des conseillers** : les membres du Conseil passent une permanence hebdomadaire réelle à la Maison du Conseil, via `NPCScheduleHooks`, sans figurants ni déplacement forcé en scène. Les blessures graves et obligations médicales/de garde sont protégées.
- **P-C1r — Soutiens civiques** : demande possible après assistance réelle ou écoutes répétées avec lien suffisant ; raison donnée pour un refus, dans les quatre langues.
- **A-N3 — Calcul** : les huit revues de Conseil concernées passent d'une fréquence par pas de 15 minutes à une révision quotidienne après 10h ; date de dernière exécution conservée dans l'état du jeu pour éviter une répétition au rechargement.
- **K5r — Pots-de-vin** : dans l'interface, la proposition n'apparaît plus auprès des conseillers sans relation de confiance établie. Le mécanisme disciplinaire et les contrats historiques restent intacts.
- **P2r — Appels** : une seule tentative d'appel par journée de jeu, avec message explicite après une tentative déjà faite.
- **A-D1 / A-D2 — Mycélium** : chaque vente sociale autonome remet une dose réelle à l'acheteur majeur ; la dépendance n'augmente qu'à la consommation. Les invendus d'une semaine sont conservés lors de la livraison suivante, dans une limite de stock.
- **K6 / W1 — Informations** : correction des destinataires `npc:` dans plusieurs événements du Conseil ; les identités clandestines de témoins non connus ne sont pas exposées par les événements publics.
- **J1r — Convocation** : le message d’avertissement indique correctement que toutes les nouvelles missions du réseau sont suspendues, pas seulement les « contrats ».
- **G19 — Avis publics** : audiences et décisions de responsabilité du Conseil désormais publiées de façon anonymisée dans la Gazette et les rumeurs.
- **Y2 / G20 / UI** : accords de genre neutralisés dans certains souvenirs français de fondateurs ; dates systématiques reformulées au rendu des souvenirs et réactions en français sans casser les paramètres des traductions ; correction automatique de `1 jetons` en `1 jeton`.

## Vérifications et réserves

Les tests ciblés du journal et du marché, du Conseil, du mycélium, des langues et des anciens contrats réussissent. Les scripts de test v126 ajoutent des cas pour un an de journal, la présence réelle des conseillers et la conservation des jetons.

**Non soldés par cette livraison :** le casting des membres de la pègre au Conseil fondateur (décision d'auteur et risque de contredire l'intrigue de double pouvoir), l'équilibrage de haut niveau de l'artiste (les achats/fouilles ont changé entre v121 et v125), l'accessibilité de toutes les Living Stories et échos (nécessite un audit narratif ciblé), la difficulté statistique des élections présidentielles, la réécriture intégrale des quatre traductions et les éléments de refonte de l'interface du casino. Les anciennes sauvegardes ne sont pas réécrites ; les nouveaux plafonds s'appliquent à leur chargement.
