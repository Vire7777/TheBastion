# Cinquante nouvelles histoires — SOUPIR: The Bastion

Catalogue de développement. Ce document révèle les sujets et les points d’entrée ; ce n’est pas une liste de quêtes affichée au joueur. Le numéro de la livraison est défini dans `src/version.json`.

**50 histoires · 119 scènes · 305 choix · quatre langues.** Dix histoires tiennent en une scène ; quarante comportent plusieurs scènes, de deux à cinq selon leurs embranchements. Un chemin donné ne passe pas nécessairement par toutes les scènes d’un arc.

Une continuation rejoint le pool aléatoire après son délai et lorsque ses conditions sont réunies. Une histoire peut donc rester en attente sans promettre une résolution le lendemain. Les personnages sont conservés d’une étape à l’autre.

## Relations et dépendances — 17 histoires

### Le carnet sous les fioles

Un carnet de ventes clandestines révèle aussi qui paie les soins des autres. Protéger le commerce, dévoiler les comptes ou suivre les bénéficiaires n’engage pas les mêmes personnes.

**4 scène(s)**. Ouverture : Bas Quartiers. Condition supplémentaire : à partir du jour 2.

`bottle_ledger`

### Le manteau à trois propriétaires

Un manteau prêté réapparaît dans une revendication de propriété. Rendre, négocier ou conserver ce qui tient chaud expose à des fidélités différentes.

**2 scène(s)**. Ouverture : Restaurant commun, Bas Quartiers, Place centrale.

`borrowed_coat`

### Le deuxième bol

Un bol mis de côté devient une faveur difficile à nommer. Le repas supplémentaire ne vient pas de nulle part.

**2 scène(s)**. Ouverture : Restaurant commun.

`second_bowl`

### Les heures des autres

Dormir après une nuit de travail et réparer une pièce commune sont deux besoins légitimes, mais bruyamment incompatibles.

**2 scène(s)**. Ouverture : Bas Quartiers, Place centrale.

`quiet_hours`

### La lettre qui ne part pas

Une lettre confiée pose une question simple : transmettre fidèlement une douleur ou donner un peu d’espoir en arrangeant les mots.

**2 scène(s)**. Ouverture : Manufactures d’insectes, Entrepôts, Restaurant commun, Bas Quartiers.

`unsent_letter`

### Un nom emprunté

Une signature empruntée sauve du temps à quelqu’un et fait porter le risque à quelqu’un d’autre. Les papiers reviennent.

**3 scène(s)**. Ouverture : Place centrale.

`borrowed_name`

### Des semelles pour témoigner

Pour témoigner, il faut pouvoir se présenter. Une demande de chaussures peut être un besoin réel, un marché, ou les deux.

**2 scène(s)**. Ouverture : Place centrale, Restaurant commun.

`witness_shoes`

### La clé rendue trop propre

Une clé confiée permet d’aider autant que de voler. Une pièce manquante change ensuite la façon de parler de cette confiance.

**4 scène(s)**. Ouverture : Ateliers / Forge.

`shared_key`

### La mauvaise plaisanterie

Une plaisanterie sur un retour d’expédition tombe au mauvais endroit. Rire, reprendre la personne ou changer de sujet ne produit pas la même compagnie.

**1 scène(s)**. Ouverture : Manufactures d’insectes, Entrepôts, Ateliers / Forge, Restaurant commun.

`last_joke`

### L'ami en uniforme

Une relation avec un garde se heurte à une plainte. L’amitié peut devenir protection, silence ou complicité.

**4 scène(s)**. Ouverture : Porte / Caserne. Condition supplémentaire : à partir du jour 5.

`friend_uniform`

### Quelqu'un doit rester

Prendre un tour auprès d’un lit soulage une personne épuisée. Rester disponible sans limite n’est pas la seule manière de tenir à quelqu’un.

**2 scène(s)**. Ouverture : Infirmerie.

`bedside_turn`

### Le petit poêle

Un petit poêle réchauffe une chambre grâce à un morceau de conduite dont un autre lieu a besoin.

**3 scène(s)**. Ouverture : Bas Quartiers, Restaurant commun.

`little_stove`

### Le voleur qui rend la monnaie

La personne qui rend ton argent vole des rations ailleurs. La loyauté envers toi ne règle pas la question du reste.

**2 scène(s)**. Ouverture : Place centrale, Entrepôts, Restaurant commun, Bas Quartiers.

`honest_thief`

### Le visage au charbon

Un portrait peut conserver un visage fatigué ou lui rendre une dignité plus flatteuse. Le modèle n’attend pas forcément ton idée de la vérité.

**2 scène(s)**. Ouverture : Place centrale.

`portrait`

### Une chanson sans les paroles

Une vieille chanson revient par morceaux. Il est possible de partager ce qui reste sans combler chaque trou.

**1 scène(s)**. Ouverture : Restaurant commun, Maison des Assemblées.

`old_tune`

### La chemise sur le fil

Une lessive commune mêle une gêne matérielle aux préjugés sur le métier d’une personne. Les deux ne se règlent pas de la même façon.

**2 scène(s)**. Ouverture : Bas Quartiers.

`washed_shirt`

### Un nom pour la pierre

Il manque un nom pour une tombe. Inventer un récit rassurant n’est pas la seule manière de ne pas abandonner le mort.

**2 scène(s)**. Ouverture : Maison des Assemblées.

`name_for_grave`

## Pouvoir et corruption — 17 histoires

### La chaise de l'autre côté

Après une promotion dans la garde, tu occupes la chaise de ceux qui te contrôlaient. Une répartition des fouilles peut devenir plainte, arrangement puis face-à-face.

**5 scène(s)**. Ouverture : Porte / Caserne. Condition supplémentaire : à partir du jour 12 ; carrière de garde : grade 2 ou supérieur.

`empty_chair`

### Le poids de la ficelle

Une balance triche pour maintenir un commerce. Réparer l’instrument ne supprime ni les coûts ni la faim des clients.

**2 scène(s)**. Ouverture : Place centrale.

`weighted_scale`

### La liste sous le coude

Une ligne d’inventaire peut disparaître d’un contrôle. Le bénéficiaire immédiat et la personne qui répondra des comptes ne sont pas forcément les mêmes.

**2 scène(s)**. Ouverture : Entrepôts, Porte / Caserne.

`sealed_list`

### Deux fois la protection

Un reçu des Brûleurs ne protège pas nécessairement d’un second prélèvement. Les justificatifs circulent moins facilement que les exigences.

**3 scène(s)**. Ouverture : Porte / Caserne, Maison du Conseil. Condition supplémentaire : à partir du jour 6.

`burner_receipt`

### Tant qu'elle tourne

Arrêter une machine dangereuse protège des corps mais interrompt des salaires ; détourner une pièce reporte le problème ailleurs.

**3 scène(s)**. Ouverture : Ateliers / Forge.

`safe_machine`

### Une croix à la craie

Une marque de suspicion finit par tenir lieu de diagnostic. Retirer la marque, maintenir la précaution ou réclamer un examen a un coût social.

**2 scène(s)**. Ouverture : Infirmerie.

`quarantine_mark`

### Les noms des généreux

Une table d’aide rassemble nourriture et fidélités politiques. Accepter un soutien ne laisse pas toujours les mains libres.

**2 scène(s)**. Ouverture : Maison du Conseil.

`election_table`

### Le tampon prêté

Un tampon permet de franchir une formalité, puis expose les personnes qui avaient accès au bureau. L’objet laisse une trace administrative.

**3 scène(s)**. Ouverture : Porte / Caserne, Maison du Conseil.

`borrowed_stamp`

### La dernière phrase

Une copie de témoignage devient plus commode à mesure que certaines phrases en disparaissent. Le mensonge tient parfois à ce qui manque.

**2 scène(s)**. Ouverture : Porte / Caserne, Maison du Conseil.

`confession_copy`

### Le lit près du poêle

Pour obtenir un lit et le financement qui va avec, on peut rendre un malade présentable aux bonnes personnes. Cela ne rend pas le lit moins rare.

**3 scène(s)**. Ouverture : Infirmerie.

`priority_bed`

### L'heure effacée

Des heures travaillées ont disparu d’un registre. Une correction, un paiement discret ou une affaire publique n’aident pas tout le monde pareil.

**2 scène(s)**. Ouverture : Entrepôts.

`invisible_overtime`

### Porter une chaise

Une conversation entendue près des puissants révèle comment se répartissent les réparations. Être admis dans la pièce ne donne pas toutes les libertés.

**2 scène(s)**. Ouverture : Quartiers Hauts.

`council_stool`

### De la cendre dans une poche

De la cendre sur une chaussure n’est pas une preuve. Le besoin de clore une affaire pousse à confondre soupçon, petite faute et culpabilité.

**3 scène(s)**. Ouverture : Porte / Caserne.

`grain_of_proof`

### S'il te plaît

Une fouille peut rester polie et être profondément humiliante. Intervenir, participer ou passer son chemin change les regards autour de toi.

**1 scène(s)**. Ouverture : Porte / Caserne.

`polite_search`

### Le silence à crédit

Un lieu reste chauffé grâce à des salaires non payés. Mettre le compte au jour menace aussi ceux qui viennent s’y réchauffer.

**2 scène(s)**. Ouverture : Maison des Assemblées.

`price_of_silence`

### Le tablier propre

Une pâtée suspecte est retirée du service. Quelqu’un devra tout de même payer le lot, le repas manquant et la réputation du lieu.

**3 scène(s)**. Ouverture : Restaurant commun.

`clean_apron`

### Le prix de la souplesse

Une exception à une règle se vend comme un geste de bonté. La personne qui encaisse n’oublie pas facilement ce précédent.

**1 scène(s)**. Ouverture : Porte / Caserne.

`mercy_tax`

## Vie communautaire — 16 histoires

### Le fond de la citerne

La file de la citerne mêle rationnement, réparation et services prioritaires. Les personnes écartées de la première décision reviennent dans la discussion.

**4 scène(s)**. Ouverture : Place centrale.

`cistern_queue`

### La corde commune

La même corde est nécessaire pour une cargaison et une veillée funèbre. Même prêtée de bonne foi, elle n’est pas à deux endroits à la fois.

**2 scène(s)**. Ouverture : Entrepôts.

`common_rope`

### La fenêtre de la salle

Une fenêtre mal protégée transforme la pluie ou la cendre en problème collectif. Les réparations peuvent ensuite servir à revendiquer des places.

**3 scène(s)**. Ouverture : Maison des Assemblées. Condition supplémentaire : météo : pluie, grand vent, tempête de cendre.

`patched_window`

### Les grandes chutes

Les chutes de grandes plaques de mycélium sont une ressource, un rebut ou un revenu selon la main qui les ramasse.

**3 scène(s)**. Ouverture : Mycélium.

`mycelium_offcuts`

### Ce qui grouille sous la porte

Des insectes d’élevage échappés peuvent retourner au stock, nourrir quelqu’un ou disparaître dans un petit trafic.

**3 scène(s)**. Ouverture : Manufactures d’insectes.

`escaped_insects`

### Une pincée pour la fête

Un repas commun se prépare malgré le peu de goût de la pâtée. Un peu de sel, une aide intéressée ou un jeu improvisé changent la soirée.

**4 scène(s)**. Ouverture : Restaurant commun.

`feast_salt`

### La cloche sans langue

Une alarme défaillante exige du travail. Elle fournit aussi un coupable commode à ceux qui préfèrent un nom à une réparation.

**4 scène(s)**. Ouverture : Porte / Caserne.

`missing_bell`

### Le fond pour qui ?

Le fond de la marmite est déjà promis, mais les personnes qui nettoient n’ont pas mangé. Le partage n’efface pas toutes les promesses.

**1 scène(s)**. Ouverture : Restaurant commun.

`soup_turn`

### La ronde du palier

Une ronde de voisinage commence comme une protection, puis apprend à choisir qui inquiéter. La solidarité peut se changer en intimidation.

**4 scène(s)**. Ouverture : Bas Quartiers. Condition supplémentaire : à partir du jour 3.

`night_watch`

### La place sur la charrette

Un nom manque après une récolte de Ronde. Une corde coupée et un récit de retour ne suffisent pas à réduire l’affaire à un héros et un lâche.

**3 scène(s)**. Ouverture : Cour des expéditions.

`ronde_manifest`

### Le récit transparent

Un récit incertain sur un Verrier doit-il atteindre l’Infirmerie comme une observation, un avertissement ou une certitude ?

**2 scène(s)**. Ouverture : Cour des expéditions.

`verrier_story`

### Le trou dans la boîte

Une caisse porte une mauvaise étiquette. Ce qui remue à l’intérieur est un petit lézard, pas un champignon.

**1 scène(s)**. Ouverture : Cour des expéditions.

`ignifere_box`

### L'odeur douce

Une odeur sucrée fait penser à une Mange-Douce. Le danger existe dans le monde ; cela ne prouve pas sa présence sur cette place.

**1 scène(s)**. Ouverture : Place centrale.

`sweet_panic`

### Sous le même auvent

Sous un auvent, un colis et une personne cherchent le même espace sec. Une petite décision laisse une impression durable.

**1 scène(s)**. Ouverture : Place centrale, Bas Quartiers. Condition supplémentaire : météo : pluie, tempête de cendre.

`dry_corner`

### La cuillère tordue

Une cuillère perdue vaut peu en jetons. Son retour, une rançon ou un geste anonyme lui donnent des histoires différentes.

**1 scène(s)**. Ouverture : Restaurant commun.

`lost_spoon`

### Les lettres sous l'eau

La pluie efface une liste de noms. On peut préserver les fragments sans prétendre savoir ce qui a disparu.

**1 scène(s)**. Ouverture : Maison des Assemblées. Condition supplémentaire : météo : pluie.

`rain_names`

## Portée des conséquences

Les effets combinent, selon les choix, relations personnelles, souvenirs, services rendus, état du personnage, jetons, réputation locale et pressions économiques temporaires. Les objets propres à un fil restent des accessoires narratifs ; ils ne deviennent pas automatiquement des objets échangeables dans tout le jeu.

La connaissance d’un acte est distincte de son existence : les décisions explicitement cachées ne déclenchent pas de gratitude ou de rancune chez quelqu’un qui ne les connaît pas. L’absence d’un protagoniste retarde les scènes qui le nécessitent ; sa mort n’est pas compensée par un remplaçant.

Le total de scènes compte les scènes écrites, pas les combinaisons de parcours. La progression reste soumise au hasard, aux lieux, aux horaires de présence et aux choix effectués.
