# SOUPIR: The Bastion — v0.3.66 CANDIDAT
## Équilibrage individuel des expéditions, ergonomie et immersion

Base : archive complète v0.3.65 CANDIDAT. Les changements portent sur l'interface partagée des expéditions officielles et du laboratoire, pas sur une refonte globale de tous les menus. Le laboratoire reste dans Options / Outils de test. Les romans, graphismes, sons, living stories, 26 scènes historiques, 79 choix et 104 entrées de dialogue des compagnons sont conservés. Pas de modification des règles générales de faim, soif et fatigue en expédition ni des tarifs médicaux.

## 1. Modèle mission par mission

| Mission | Objectif / réglage | Justification |
|---|---|---|
| Récolte de Rondes | 2/2/3/4 unités ; minimum 2/3/3/4 sites | Objectif de collecte et dangers spécifiques maintenus. |
| Fouille | 2/2/3/4 unités ; minimum 2/3/4/4 sites | Plus de possibilités de prospection ; réserve de temps ajustée. |
| Chasse | 2/2/3/4 unités ; minimum 4/5/6/7 sites | Corrige la rareté du gibier dans les cartes difficiles. |
| Reconnaissance | 6/7/8/9 cases visitées (départ inclus) | Objectif de reconnaissance indépendant du butin. |
| Caravane | Livraison minimale 85 % | Les pertes restent réelles et visibles. |
| Ravitaillement | Livraison minimale 90 % | Un contrat exige davantage d'intégrité matérielle. |
| Aide | Livraison minimale 90 %, médecine et sort des fugitifs distincts | Le bilan humain ne se résume pas à la cargaison. |
| Tribut | Livraison contractuelle 100 %, personnes nommées | Aucun captif retiré d'une jauge par un incident générique. Le refus reste distinct de la réussite du contrat. |

Chaque mission possède ses propres facteurs de temps et de blessure. Les ressources d'exploration possèdent au moins un site objectif à 2–4 déplacements réels du véhicule, dans un habitat compatible ou adapté si nécessaire. Les événements routiers génériques sont tirés sans remise par paquet, sans répétition immédiate à sa frontière. Les anciennes rencontres narratives et les dialogues de suivi ne sont pas supprimés. Une carte ne devient pas automatiquement facile : le joueur ignore le contenu des cases non explorées.

La compétence pertinente influe toujours sur les choix. Les nouvelles modulations tiennent notamment compte de la médecine sur le convoi d'aide, de la préservation et de la mécanique lors des avaries. La boussole équipée donne réellement +2 en orientation. Les bonus de l'outil actif sont explicitement présentés sur le manifeste en voyage. Les compétences effectives sont figées dans le départ officiel. Aucun bonus fictif ou jeton supplémentaire n'est accordé par l'interface.

Une manoeuvre ratée peut endommager véhicule et cargaison avant la livraison. Une livraison effectuée n'est jamais annulée rétroactivement par ces nouvelles avaries. L'ancienne rémunération contractuelle v0.3.65 est conservée ; le résultat matériel dépend des seuils ci-dessus, les récompenses matérielles des convois exigent toujours au moins 75 % livrés. Les pertes, retards, décès et abandons ne sont pas effacés par le seuil de réussite. Les anciennes expéditions actives sans marqueur balance366 conservent leurs anciens seuils et budgets. Ce n'est pas une migration des itinéraires déjà générés.

## 2. Mesures comparatives

Matrice archivée v0.3.65 : 3 840 essais. Matrice v0.3.66 finale mécanique : 3 840 essais, mêmes combinaisons (8 missions × 4 difficultés × 3 profils × 40 graines). La première itération v0.3.66 (3 840 essais supplémentaires) est conservée à titre de preuve du réglage, mais n'entre pas dans la comparaison finale. Le pilote V9 ne lit pas les dangers ou les ressources cachés et ne force pas les tirages dans la matrice ; les profils de compétences sont synthétiques (novice 1, spécialiste 4 dans les compétences du manifeste et 1 ailleurs, expert 5). Ces essais ne sont donc pas des parties de carrière. Les tests de branche forcés, eux, servent à vérifier les conséquences et non à estimer leur fréquence.

L'objectif matériel complet est mesuré séparément de la réussite globale. Les 32 moyennes mission/difficulté de durée relative au manifeste sont comprises entre 94,0 % et 100,9 % après réglage (81,8–113,6 % avant). Cela ne garantit pas la durée d'une mission individuelle. La solde/24 h exclut l'attente, la nourriture, le logement et les soins. Les cibles des convois ayant changé, une hausse de réussite contractuelle ne signifie pas une hausse de livraison effective.

### Tableau complet par mission et difficulté

120 essais par ligne et par version ; blessures/décès = fraction de missions dont au moins un compagnon est blessé/décédé. Les taux sont des observations de l'automate, pas des probabilités universelles.

| Mission | Difficulté | Objectif complet .65 → .66 | Durée .66 / annoncée | Blessure .66 | Décès .66 | Solde/24 h .65 → .66 |
|---|---|---:|---:|---:|---:|---:|
| Récolte de Rondes | Facile | 85.8 % → 85.8 % | 94.2 % | 8.3 % | 0.0 % | 13.6 → 13.2 |
| Récolte de Rondes | Normale | 83.3 % → 82.5 % | 96.0 % | 15.0 % | 0.0 % | 15.1 → 14.4 |
| Récolte de Rondes | Difficile | 60.0 % → 60.0 % | 94.6 % | 33.3 % | 1.7 % | 14.5 → 14.1 |
| Récolte de Rondes | Extrême | 40.0 % → 37.5 % | 100.9 % | 32.5 % | 4.2 % | 12.4 → 12.4 |
| Fouille | Facile | 91.7 % → 91.7 % | 96.9 % | 6.7 % | 0.0 % | 12.7 → 12.2 |
| Fouille | Normale | 85.0 % → 85.0 % | 94.4 % | 9.2 % | 0.0 % | 15.2 → 13.4 |
| Fouille | Difficile | 68.3 % → 70.8 % | 94.0 % | 27.5 % | 0.0 % | 14.8 → 14.7 |
| Fouille | Extrême | 50.8 % → 50.8 % | 96.7 % | 39.2 % | 4.2 % | 13.4 → 13.6 |
| Chasse | Facile | 70.8 % → 77.5 % | 98.0 % | 5.0 % | 0.0 % | 11.8 → 13.0 |
| Chasse | Normale | 58.3 % → 80.8 % | 97.7 % | 11.7 % | 0.0 % | 11.9 → 16.2 |
| Chasse | Difficile | 20.8 % → 60.0 % | 97.1 % | 17.5 % | 0.0 % | 8.3 → 16.3 |
| Chasse | Extrême | 3.3 % → 42.5 % | 99.4 % | 29.2 % | 0.8 % | 8.3 → 15.4 |
| Reconnaissance | Facile | 95.0 % → 95.0 % | 94.3 % | 0.0 % | 0.0 % | 14.1 → 13.0 |
| Reconnaissance | Normale | 90.8 % → 90.8 % | 98.3 % | 8.3 % | 0.0 % | 14.6 → 13.8 |
| Reconnaissance | Difficile | 91.7 % → 90.8 % | 98.4 % | 5.8 % | 0.0 % | 17.1 → 16.1 |
| Reconnaissance | Extrême | 81.7 % → 82.5 % | 98.9 % | 14.2 % | 0.8 % | 17.7 → 16.9 |
| Caravane | Facile | 0.0 % → 80.0 % | 97.9 % | 10.0 % | 0.0 % | 10.1 → 11.3 |
| Caravane | Normale | 0.0 % → 67.5 % | 98.9 % | 14.2 % | 0.0 % | 11.1 → 12.1 |
| Caravane | Difficile | 0.0 % → 61.7 % | 99.6 % | 21.7 % | 0.0 % | 12.8 → 13.4 |
| Caravane | Extrême | 0.0 % → 60.0 % | 99.2 % | 27.5 % | 4.2 % | 14.5 → 14.6 |
| Ravitaillement | Facile | 30.8 % → 33.3 % | 98.9 % | 8.3 % | 0.0 % | 10.4 → 10.5 |
| Ravitaillement | Normale | 30.8 % → 31.7 % | 99.0 % | 10.8 % | 0.0 % | 11.9 → 11.9 |
| Ravitaillement | Difficile | 32.5 % → 30.8 % | 99.8 % | 21.7 % | 0.0 % | 14.0 → 13.2 |
| Ravitaillement | Extrême | 30.8 % → 32.5 % | 99.7 % | 25.8 % | 3.3 % | 15.0 → 14.2 |
| Aide | Facile | 33.3 % → 88.3 % | 98.3 % | 6.7 % | 0.0 % | 10.7 → 11.8 |
| Aide | Normale | 33.3 % → 86.7 % | 99.5 % | 9.2 % | 0.0 % | 11.9 → 12.7 |
| Aide | Difficile | 33.3 % → 70.8 % | 100.0 % | 15.0 % | 1.7 % | 13.5 → 13.9 |
| Aide | Extrême | 33.3 % → 64.2 % | 99.5 % | 21.7 % | 3.3 % | 15.3 → 15.3 |
| Tribut humain | Facile | 100.0 % → 100.0 % | 98.7 % | 3.3 % | 0.0 % | 12.1 → 12.2 |
| Tribut humain | Normale | 100.0 % → 100.0 % | 99.4 % | 24.2 % | 0.8 % | 13.4 → 13.3 |
| Tribut humain | Difficile | 100.0 % → 100.0 % | 100.0 % | 17.5 % | 4.2 % | 15.9 → 15.3 |
| Tribut humain | Extrême | 100.0 % → 100.0 % | 100.0 % | 28.3 % | 3.3 % | 17.2 → 16.4 |

### Interprétation et réserves

En difficulté extrême, chasse : 3,3 % → 42,5 % d'objectifs complets et 8,3 → 15,4 jetons/24 h de mission. La récolte de Rondes recule légèrement (40 → 37,5 %). Sur les convois extrêmes, la cargaison moyenne réellement livrée diminue : caravane 90,6 → 82,2 %, ravitaillement 83,1 → 74,7 %, aide 96,2 → 87,2 %, tribut 100 → 100 % avec la stratégie de livraison du pilote. Le nouveau seuil est une décision de conception, pas une preuve d'amélioration de la livraison. Des décès supplémentaires sont observés dans certains convois, même si les taux agrégés sont voisins. Les besoins économiques hors mission ne sont pas recalibrés.

| Indicateur | v0.3.65 | v0.3.66 |
|---|---:|---:|
| Missions terminées sans blocage | 3 840 | 3 840 |
| Missions avec au moins un compagnon blessé | 674 | 635 |
| Missions avec au moins un compagnon mort | 40 | 39 |
| Missions avec compagnon en attente/abandonné | 0 | 0 |

Le pilote revient rapidement lorsqu'un compagnon est blessé ; il n'est pas représentatif des stratégies d'abandon ou des joueurs imprudents. Un test contrôlé de départ/abandon/retour officiel confirme une absence réelle de cinq jours. La fréquence des disparitions naturelles n'est pas estimable avec cette seule stratégie. L'objectif n'est pas de rendre toutes les missions faciles : le taux complet par profil, toutes missions et difficultés confondues, est 44,3 % novice, 76,7 % spécialiste, 93,8 % expert (seuils nouveaux). Les moyennes n'autorisent pas de conclure à l'équilibre complet des 26 carrières.

## 3. Conséquences persistantes

Le moteur officiel continue à appliquer le choix du dilemme avant d'avancer l'horloge, puis les conséquences sur les personnes réellement inscrites. Le carnet de retour archive la tension réelle avec les Brûleurs avant/après, le choix et son résultat, le sort des fugitifs, les identifiants réellement libérés/ramenés et les variations effectivement appliquées des liens joueur-compagnon. Les relations inter-PNJ continuent d'utiliser le moteur social officiel. Aucun nouveau PNJ fictif n'est inventé pour le secours des fugitifs.

Le scénario de libération (issue injectée pour couvrir la branche) a retiré sept personnes nommées de leur Liste ; le rapport et les liens sont identiques après sérialisation/rechargement et une deuxième validation du retour est refusée. Le navigateur a vérifié la réquisition : tension 39 → 37, 75 % de cargaison livrée, neuf événements correctement relus, salaire unique de cinq jetons, 345 minutes. Le bilan politique à plusieurs mois et l'évolution des opinions à long terme ne sont pas validés par cette passe.

## 4. Ergonomie et immersion

- Objectif contractuel et progression visibles, avec cargaison restante avant livraison, quantité livrée après livraison, durée annoncée et repère de temps local (distinct de l'horloge globale).
- Tableau de bord repliable, stress et temps toujours visibles ; consignes, équipage et bonus d'outil regroupés. Dans les petits écrans, la rencontre précède le décor pendant un événement ou au retour. Le décor, la carte et les commandes demeurent accessibles.
- Dernier résultat ouvert seulement après un nouveau résultat ; état des volets et position de défilement préservés autant que possible. Une nouvelle rencontre sur mobile ramène vers la scène. Indication de phase, commandes à taille tactile et libellés accessibles.
- Retour assisté sur l'itinéraire déjà connu : chaque déplacement utilise le véritable moteur, consomme son temps et ses tirages, et s'arrête devant une rencontre ou un compagnon à secourir. Il ne valide ni une décision, ni la fin de l'expédition. Comparaison exacte avec les mêmes déplacements manuels.
- Correction du mauvais appel à la fonction de localisation du carnet : les événements archivés sont désormais relus avec leur texte réel dans la langue active.
- Les 26 nouvelles clés d'interface possèdent une valeur dans chacune des quatre langues. Le registre général passe ses 52 880 contrôles de valeurs (13 220 clés). Contrôles Chromium à 390, 768, 1 440 pixels : aucun débordement horizontal constaté pour le contenu, l'objectif et les choix du scénario. Ce n'est pas une validation physique Android ni un audit linguistique littéraire exhaustif.

## 5. Validation des sources livrées

- 576 modules JavaScript, 1 436 dépendances d'ordre, aucun problème signalé par le validateur ; 44 chapitres anglais, 68/68 licences audio documentées. 116 ressources référencées, 117 déclarées (ancien sprite facultatif).
- Deux compilations Tweego 2.1.1 indépendantes, mêmes octets HTML : `b3a46132d4c464701a7aee99299c42d4957887f2edd72447f909b7081753a33f`.
- Cinq suites autonomes (`expedition-narrative-362`, `expedition-companions-363`, `expedition-field-364`, `expedition-balance-365`, `expedition-polish-366`) réussies : 26 scènes, 79 choix, 379 branches contrôlées, 1 216 comparaisons de localisation historique, 1 600 cartes et 1 600 convois du test narratif, 80 paires de convois avec/sans discussion, huit parcours officiels V9, 480 nouvelles cartes, 640 nouvelles routes et retour assisté. Les nombres se rapportent aux suites respectives ; ils ne sont pas additionnés en un unique nombre de tests indépendants.
- Chromium : vrai convoi officiel dans fixture préparée, sélection des véritables compagnons, langues, trois largeurs, dialogue, sauvegarde/reprise avec stockage émulé, dilemme et rapport, paiement unique. Les résultats forcés de la fixture ne mesurent pas la difficulté. Le laboratoire reste isolé. Captures dans `browser366-final/`.
- La suite générale des 2 921 tests n'a pas été rejouée intégralement sur .66. Pas de certification Android physique, F5 natif ou reprise après fermeture complète du navigateur. Les parties de carrière V9 de 100 jours ne sont pas validées ici, ni les évolutions politiques multi-mois. Le résultat demeure CANDIDAT.

Les fichiers `matrix-365.json`, `matrix-366-first.json` et `matrix-366-final.json` contiennent les essais individuels. Les dernières retouches d'interface et les nouveaux tests n'ont pas modifié les règles de la matrice finale. Les quatre suites historiques et Chromium ont été rejoués après ces retouches ; le test autonome final couvre aussi le scénario de disparition. Aucune ressource graphique, sonore, livre ou living story n'a été remplacé.
