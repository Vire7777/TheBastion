# v0.3.93 — Viabilité des métiers : fin de la spirale d'échecs

Constat : les benchmarks métier n'avaient été joués que sur la graine A, qui est favorable. Avec 5 graines (A à E), en v0.3.92, 7 parcours sur 20 n'atteignaient pas le jour 50 : forgeron 2/5, cuisinier 3/5, infirmier 3/5, garde 4/4 (plus un arrêt du robot). Cause : une spirale sans plancher. Un mauvais service vidait la réserve de départ, puis chaque échec était compté plusieurs fois dans les jets suivants.

## Changements de gameplay
- **Dettes en retard :** une seule pénalité par créancier et par jour (+1 jeton, -2 réputation du quartier, -1 réputation du Bastion), et non une par achat à crédit. Avant, quatre gourdes impayées coûtaient quatre pénalités par jour.
- **Relation avec le chef au travail :** la sympathie (souvent une première impression) pèse moins que la confiance et le respect. L'effet total est borné à ±8, au lieu de ±15. Les interactions sociales sont inchangées.
- **Catastrophes au travail :** au plus 15 % des jets de travail (jet au-dessus de 85), même quand la chance est très basse. Un travailleur en difficulté échoue au lieu de provoquer un accident un jour sur deux.
- **Réputation au travail :** les malus cumulés de l'opinion du chef, de la réputation du quartier, de celle du Bastion et du standing sont plafonnés à -10 sur un jet de travail.
- **Intégration :** +6 aux jets de travail pendant les 10 premiers services au premier grade d'un emploi.
- **Forge et réparation :** difficulté des services 6 / 9 / 12 / 15 / 18, au lieu de 9 / 12 / 15 / 18 / 21. Le premier grade était bien plus dur que la cuisine (2) ou les soins (3).
- **Première promotion standard** (restaurant, entrepôts) : le chef doit seulement ne pas être hostile (score professionnel ≥ -10, au lieu de ≥ 0). Avant, une mauvaise première impression bloquait le premier grade pour toujours. Les grades suivants sont inchangés.

- **Niveau Moyen par défaut :** une nouvelle partie démarre en Moyen, le niveau sur lequel les métiers sont équilibrés. Un joueur qui avait déjà choisi un niveau le garde.
- **Extorsion des bas-fonds :** une tentative ratée de convaincre ou d'intimider le gang ne peut plus être retentée jusqu'à réussir. Il reste à offrir quelque chose ou à se battre.
- **Taille du texte (accessibilité) :** nouveau réglage Normale / Grande (112 %) / Très grande (125 %), qui agrandit le texte et les boutons de tout le jeu. Sur la carte du Bastion, le quartier sélectionné au clavier est maintenant entouré.

## Rééquilibrage des carrières (objectif en niveau Moyen)
Objectif : en niveau Moyen, un joueur sensé atteint le dernier grade de son métier vers le jour 50, avec environ 200 jetons. Mesuré sur 14 métiers × 5 graines.
- **Promotions standard** (entrepôts, restaurant, infirmerie, pharmacie) : grade 3 avec les compétences du poste au niveau 2 (au lieu de 3), grade 4 au niveau 3 (au lieu de 4). **Une seule** compétence du poste peut avoir un niveau de retard. Le dernier poste apporte souvent une compétence que le travail seul ne fait pas monter à temps.
- **Apprentissage :** le travail donne 2 à 6 XP par compétence et par service (au lieu de 1 à 5). Un livre donne deux fois plus d'XP (20 / 40 / 60 / 80 / 100 selon le tome).
- **Bibliothèque du Conseil :** tous les deux jours, un tome quitte les rayonnages et un autre, absent jusque-là, arrive. Les livres achetés restent au joueur ; un livre emprunté ne part jamais.
- **Difficulté :** nouveau bonus aux jets de travail des employés, +8 en Facile, +5 en Moyen, 0 en Difficile, -3 en Impossible.
- **Garde :** difficulté des services 9 + grade (au lieu de 12 + grade).
- **Paies** (grade 0 → dernier grade) :
  - journalier et marchand 6 / 8 / 11 / 14 / 18 (au lieu de 4 / 6 / 8 / 11 / 15) ; coursier 7 / 10 / 14 (au lieu de 6 / 8 / 11) ;
  - manutention et magasin 6 / 8 / 10 / 13 / 17 (au lieu de 4 / 6 / 8 / 11 / 15) ;
  - cuisine 6 / 8 / 11 / 14 / 18 ; réserves 7 / 9 / 11 / 14 / 18 ; presse 6 / 8 / 11 / 14 / 18 ;
  - coursier 8 / 12 / 17 ;
  - en baisse, car trop riches : réparation 5 / 7 / 9 / 12 / 16, forge 6 / 8 / 12 / 14 / 18, garde 5 / 8 / 11 / 15, soins 7 / 10 / 12 / 15 / 19, pharmacie 6 / 7 / 9 / 12 / 15.
- **Coursier :** difficulté des tournées 6 + 4 × grade (au lieu de 9 + 4 × grade) ; confiance demandée pour monter 4 puis 18 (au lieu de 8 puis 24).
- **Réserves du restaurant :** difficulté 2 / 5 / 8 / 11 / 14 (au lieu de 3 / 6 / 9 / 12 / 15).
- **Inspecteur du Conseil :** 2 à 4 dossiers par semaine au grade 1 (au lieu de 1 à 4), 3 à 4 ensuite (au lieu de 2 à 3) ; primes des enquêtes avancées 26 / 36 / 48 (au lieu de 18 / 28 / 42). Le Conseil verse aussi une **indemnité journalière** (la paie du grade) le premier jour où l'inspecteur travaille un dossier ; la prime reste versée à la clôture. Textes mis à jour dans les 4 langues.
- **Pègre :** une course rapporte 24 + 6 × grade (au plus 48). Elle compte comme un travail (difficulté 4 + grade, au lieu d'un jet social à 7 + grade), une course partielle paie 70 %, et elle est toujours payée : la caisse du réseau, puis la poche du patron, puis le destinataire du colis. Le réseau prend 30 % des courses et des ventes, 40 % des cambriolages. Un cambriolage se fait à 4 + grade jusqu'au rang 2, puis à 6 + grade (au lieu de 12 + grade), sans que l'avis des habitants endormis compte. Il rapporte jusqu'à 18 + 6 × grade, dans la limite de la bourse de la victime ; un cambriolage partiel compte comme un crime et rapporte la moitié.
- **Pègre, sommet (nouveau) :** les gérants touchent chaque jour une part de la caisse du réseau : 8 jetons pour un poste de rang 3 (casino, fosse, bar, recel, recouvrements, routes, mycélium), 12 pour un poste de rang 4, 20 pour le parrain. La part est prise sur de vraies pièces ; une caisse presque vide paie ce qu'elle contient, une caisse vide ne paie rien. Sous un parrain joueur, chaque membre de l'équipage verse 3 jetons par jour de sa propre bourse s'il lui en reste au moins 8 et qu'il n'est pas trop rancunier. La part s'affiche dans l'audience, en 4 langues.
- **Coup d'État plus difficile :** l'affection du parrain pour le joueur ne compte plus dans le jet (elle donnait jusqu'à +31 points). La difficulté passe à 26 − 2 par allié de confiance (au moins 16, au lieu de 24 − 2 par allié et au moins 13), et le soutien du réseau donne de −6 à +12. Sur 5 graines au niveau Moyen, les meilleures chances tombent de 90–99 % à 11–69 % ; 2 personnages deviennent parrain (jours 22 et 48), 1 échoue et est exilé, 2 n'osent pas.
- **Artiste :** le revendeur accepte un dépôt-vente dès la première vente et 1 point de réputation, ou dès qu'il n'a pas de quoi racheter l'œuvre comptant. Les œuvres fabriquées valent le double (`A.WORK_VALUE_SCALE = 2`) ; les reliques trouvées ne changent pas.
- **Statuettes de cendre (nouveau) :** un artiste (trait artistique, ancien artiste ou outils) peut modeler une statuette de cendre sans matériel, chez lui ou à l'atelier public. Cela prend 2 heures. Le revendeur d'art les achète 4 jetons pièce, 3 par jour au plus, et le joueur en garde 4 au plus sur lui. Le revendeur paie de sa bourse ou les revend aussitôt aux passants du marché : l'argent vient toujours d'un vrai habitant. Les statuettes ne comptent ni comme œuvres ni comme ventes. Textes dans les 4 langues.
- **Jet de création de l'artiste (nouveau) :** chaque œuvre passe par un jet de travail (fabrication, estimation, raisonnement ; difficulté 9 + difficulté de la recette ; bonus pour le trait artistique, la collaboration et le niveau d'artiste). Réussite exceptionnelle : une qualité de plus. Réussite : la qualité attendue. Réussite partielle : une qualité de moins. Échec : une pièce « ratée », qualité 1, vendue moitié prix. Catastrophe : rien n'est créé, les pièces et la cotisation sont perdues. Le jet suit le niveau de difficulté (réussite médiane mesurée : Facile 99 %, Moyen 80 %, Difficile 58 %, Impossible 18 %). Pour compenser les pièces perdues, les œuvres fabriquées valent le double de leur valeur de base, au lieu de 1,5 fois.
- **Expéditions :** le contrat est désormais de (8 + 20 × heures / 24) × 1, 1,25, 1,6 ou 2,1 selon le risque (au lieu de (4 + 10 × heures / 24) × 0,9 à 1,3). Une expédition dangereuse rapporte gros, et elle se cumule avec un emploi.
- **Correctif expéditions :** une équipe complète (6 habitants et le joueur, possible avec 7 places publiées) rendait la sauvegarde du terrain illisible après le départ (« crew » invalide). La limite passe à 8, avec un test qui échoue sur l'ancien code.

- **Colporteur de reliques (cour des expéditions) :** le bouton « Pourquoi ne pas le vendre avec les autres reliques ? » désactivait tous les choix d'une scène verrouillée, et le joueur restait bloqué. La scène se redessine maintenant avec la réponse.

## Benchmarks (5 graines, 50 jours)
Résultat avec les robots améliorés (module commun `tests/benchmark-career-v10/life.mjs` : factures, petits boulots dans tous les quartiers, collègues, livres et mentors), en vie au jour 50 : forgeron 5/5, cuisinier 3/5, infirmier 5/5, garde 5/5. Les soins restent payants. Les deux cuisiniers qui échouent restent au premier grade avec un chef hostile et ne rattrapent pas leur loyer en retard. Les robots de référence exécutent désormais les minuteurs en attente quand un modal n’a aucun bouton actif.

Non modifié : salaires, seuils de standing et de services, besoins, loyers. La champignonnière utilise l'ancienne formule de difficulté (9 + 3 × grade) : à vérifier lors de son propre benchmark.
