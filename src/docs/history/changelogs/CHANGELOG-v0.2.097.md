# v0.2.097 — Consequences politiques et contrepouvoirs autonomes

Base officielle : v0.2.096. Version incrementale +0.0.001 ; aucune suppression de ressources ou de biographies.

## Situations collectives réelles
- Deux familles de crises civiques supplementaires : precarite du logement sans inventer de bail ou d'expulsion, et conflits de revenus lies a de vraies retenues de salaire.
- Petitions autonomes de PNJ effectivement touches ; alternance des familles de crise pour eviter qu'une penurie permanente monopolise tous les dossiers.
- Une approbation ne cree jamais de provisions ou de jetons. Pour l'aide au logement, des adultes volontaires peuvent transferer des jetons existants avec conservation du total. Pour le travail, le Conseil peut mettre fin a une retenue de salaire documentee, pas inventer une paie.
- Sans moyens, le dossier reste explicitement bloque et peut alimenter une contestation.

## Contestation autonome du president PNJ
- Deux petitions echouees emanant d'au moins deux habitants reels, un collegue favorable a une audience, un delai de trois jours, puis un vote de conseillers vivants.
- La destitution n'est ni automatique, ni declenchee par une jauge ; un president integre peut etre maintenu.
- Si le poste est perdu, le siege devient vacant sans ajout d'un huitieme conseiller et sans recoptation immediate du titulaire destitue.
- Le joueur conseiller peut voter une seule fois dans l'audience.

## Consultations clandestines
- Apres une reponse, une entente distincte peut fournir une information politique ou une provision prise sur un stock NPC reel, a condition qu'un contact valide existe.
- Le parrain n'obtient pas de vote au Conseil, son identite demeure secretement geree ; les accords anciens ne lient pas son successeur.
- L'evenement de livraison n'expose jamais l'identite cachee du fournisseur parmi ses acteurs visibles.

## Campagnes personnalisees
- Debats facultatifs avec un vrai candidat rival present a la Maison du Conseil ; un seul debat par rival et une influence limitee sur la cooptation.
- Aucun PNJ n'est cree ou deplace pour faire apparaitre une campagne.

## Controle qualite
- Nouvelles regressions dans `tests/suites/council-deepening-097.test.mjs` ; toutes les nouvelles chaines en FR, EN, ES, HU.
- Les simulations et rapports doivent indiquer leurs limites : le logement n'est pas encore une simulation de baux, l'instruction judiciaire et la politique des PNJ restent partiellement abstraites.

## Correctif de performance constate pendant la simulation
- Pour chaque petition autonome en attente, la recherche de porteurs est effectuee au maximum une fois par jour, au lieu de se repeter a chaque pas de quinze minutes.
- Les personnes eligibles sont calculees une seule fois par tentative, puis les participants sont verifies par ensemble d'identifiants. Un test de regression mesure le nombre reel d'appels.
