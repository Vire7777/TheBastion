# SOUPIR — La Liste des Brûleurs : spécification narrative préparatoire (v0.1.241)

**Note historique : les règles éditoriales et les seuils d’audit de ce document v241 ont été actualisés dans `EDITORIAL-AUDIT-ADDENDUM-v242.md`. Ce document ancien ne fait plus autorité sur ces deux points.**

**Statut : document de conception, PAS une fonctionnalité ajoutée en v241.** La Liste ne sera implémentée qu'après validation des vies et récits jouables des habitants. Les trois romans font autorité. Aucun texte de ce document ne tranche les ambiguïtés du tome I.

## Canon à préserver

- Le Bastion est une société de survie, où l'utilité, le rang social, le besoin de bouc émissaire, la dette et l'arbitraire dominent. Les décisions collectives peuvent être préparées à l'avance ; les assemblées peuvent être des cérémonies d'approbation.
- Le Bourdon et les Rondes sont des réalités quotidiennes, et leur danger n'est pas décoratif. Des enfants participent au travail et sont considérés comme remplaçables par les Brûleurs.
- Les jeunes captifs adultes des deux sexes peuvent être choisis pour l'exploitation des Brûleurs (en particulier l'exploitation sexuelle, évoquée de manière non explicite), et pas principalement comme main-d'œuvre.
- Un enfant n'a aucune immunité sociale contre le travail forcé, les coups, l'humiliation, la trahison, le vol ni la disparition. **Aucune mécanique, scène, dialogue ou allusion sexuelle impliquant un mineur.** Toutes les mécaniques intimes restent réservées aux adultes vérifiés, sans coercition sexuelle par le joueur.
- Matej et Jure : il n'est jamais établi si Matej a trompé Maja en promettant une protection impossible ou s'il a délibérément fait inscrire Jure pour la détruire. Aucun journal, narrateur omniscient ou récompense ne doit confirmer l'une des hypothèses.
- Une promesse de protection peut être sincère, mensongère, inefficace, ou servir de couverture à une trahison ; le résultat ne prouve pas le pouvoir de celui qui la prononce.

## Trois forces motrices, sans triche centrée sur le joueur

1. **Besoins des Brûleurs.** La demande extérieure précède les nominations ; sa taille et ses catégories varient selon les besoins et les circonstances du monde. Les enfants sont requis pour les Rondes ; les jeunes captifs adultes peuvent être visés pour l'exploitation.
2. **Rapports de force locaux.** Certains responsables protègent les leurs, sacrifiant les familles faibles ; d'autres manipulent une désignation pour solder une rancune. Une dette ou une fidélité peuvent réellement changer une position — mais n'assurent rien.
3. **Arbitraire et incertitude.** Une candidature peut être retenue sans mobile intelligible. Les intentions peuvent être inconnues des habitants et même du joueur. Aucune « justice » automatique ne doit équilibrer les résultats.

Interdit : accroître la chance de sélection des PNJ uniquement parce que le joueur leur parle, les aide, les fréquente ou les apprécie. Autorisé : qu'un PNJ situé dans le monde cherche activement à frapper une famille qu'il déteste, si ce mobile s'appuie sur des faits et des moyens de pression réels.

## Scènes possibles et perception

1. **Camions, marchandages, silences.** Demande annoncée avec ressources et profils demandés ; les personnes n'ont pas forcément l'explication des chiffres. Un responsable peut promettre une intervention, y compris sans influence démontrable.
2. **Délibérations locales.** Informations fragmentaires : discussions de couloirs, rumeurs, plaintes, témoignages contradictoires. Le dossier interne conserve une vérité limitée (qui a agi, qui savait quoi), pas une réponse omnisciente sur chaque motif.
3. **Assemblée.** La liste finale peut être connue avant la séance. Des noms sont prononcés ; certains absents ne peuvent protester. Le nouvel arrivant est un témoin peu crédible et une cible commode ; intervenir reste possible et risqué.
4. **Départ.** Les emmenés disparaissent concrètement des lieux, du travail, des repas et des ménages. Certaines personnes restent sans nouvelles. Les accompagnateurs âgés peuvent partir sans espoir de retour. Pas de scène explicite pour les violences sexuelles.
5. **Retombées.** Une couchette vide, un bol que personne ne prend, un registre corrigé, un proche furieux, la reprise des corvées, une vengeance différée ou une solidarité inattendue ; les souvenirs et ressentiments persistent longtemps après l'événement.

## Conditions de vérité et d'interface

- Les `EventLedger` vérité / `knownTo` / témoignages / rumeurs restent séparés. Un acte peut avoir plusieurs versions et rester sans explication ; les absences doivent néanmoins être perceptibles.
- Les PNJ ont un destin sans le joueur. Les influences économiques, les familles, l'emploi, le Conseil, la réputation et les rancunes doivent être pris en compte via les façades d'état existantes.
- La sélection est déterministe pour une même graine et un même historique du monde. Charger une sauvegarde ne redésigne personne.
- Aucune décision ne garantit une sortie « héroïque » ; une protection obtenue, une fuite ou un sacrifice rare peuvent malgré tout compter.
- Protéger une personne peut endetter cette personne envers un puissant. Dénoncer un abus peut rendre les choses pires.

## Seuil à atteindre AVANT de programmer la Liste

Sur une partie de 45 jours de nouvel arrivant, jouée dans le vrai navigateur : au moins **six témoignages datés**, le premier **avant J14**, au moins **deux chaînes complètes réellement entendues**, et **une suite de sanction audible**. Sur les quatre mondes de référence, au moins **trois destins M3/20** selon le barème d'audit. Compter les faits au moment de leur émission ; compter séparément les paroles effectivement dessinées à l'écran. Les origines ne doivent pas disparaître du registre avant leurs suites.

En cas de non-validation : améliorer d'abord la causalité et la crédibilité des voix, sans fabriquer de destins pour réussir un score.
