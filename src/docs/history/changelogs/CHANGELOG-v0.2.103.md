# SOUPIR: The Bastion — v0.2.103

Date : 6 novembre 2026. Base officielle : v0.2.102.

## Consolidation des audits v0.2.100 (Claude) et v0.2.102 (indépendant)

La v0.2.103 ne modifie ni le canon politique des sept sièges et des fondateurs, ni la Liste des Brûleurs, ni les trois romans, ni le code des repas et du recrutement de la v0.2.102.

### Justice, preuves et économie

- **P1, plaintes** : une allégation libre sans preuve reste recevable, mais n'accorde plus de réputation à son dépôt. Une même catégorie déposée le même jour ne produit pas plusieurs dossiers génériques. Identifiants uniques et résultat propre dans quatre langues.
- **P2, appels** : mémoriser le paiement réellement prélevé (y compris une amende partiellement payée), les modifications de suspicion et réputation et les permis touchés ; un appel favorable rembourse le paiement une seule fois, restaure les effets mesurés et conserve un historique borné. Les anciennes sanctions sans reçu ne créent pas d'argent supposé.
- **J1, justice des gardes** : trois jours après une convocation officielle ignorée, le réseau refuse de nouveaux contrats tant que le joueur n'a pas répondu. Aucune condamnation par défaut ni révélation secrète.
- **J2, amendes criminelles** : indemnisation éventuelle d'un proche adulte dans la limite de sa bourse ; solde transféré à une caisse des gardes persistante, jamais à la bourse privée du juge. Conservation du montant exact.
- **K5, pots-de-vin du Conseil** : l'argent n'est débité que si la proposition est acceptée, puis va à la bourse du conseiller réel ; les refus rendent les jetons. Aucune transaction au-delà de la capacité de la bourse.
- **A-N1, secours** : ne plus annoncer l'annulation d'une retenue de salaire lorsque seule une perte d'emploi ou de revenu non retenu est enregistrée.

### Conseil et récit

- **K3, décisions publiques** : vacances, nominations, décisions de crise et résultats d'élection du président déposent une annonce au réseau de rumeurs et à la Gazette. Une annonce affichable n'accorde pas immédiatement sa connaissance au joueur. Aucune identité mafieuse confidentielle n'y figure.
- **K3, candidature** : une vacance ordinaire est désormais annoncée pour sept jours au lieu de trois ; les tests de succession ont été mis à jour. La règle des sept sièges n'est pas modifiée.
- **K2, auteur de motion** : une proposition du joueur ne conserve plus un faux parrain, motif ou dossier de crise de la motion PNJ qu'elle remplace.
- **K4, présidence** : le président sortant vote pour son propre maintien, au lieu de voter mécaniquement pour le joueur qui le défie. Le recalibrage global des scores de popularité reste à étudier.
- **N3, fil privé** : l'ouverture connue reste recherchable lorsqu'une suite récente existe, pour éviter qu'une conclusion isolée ne soit la première scène accessible.
- **G12, faux suivi** : deux répliques neutres ne promettent plus un événement ultérieur si aucun fil n'est actif.

### Textes et interface

- **H1** : les quatre langues décrivent le silence du Bourdon comme une interruption de trois heures.
- **X1** : les gabarits de dossiers collectifs fonctionnent aussi bien pour logement et emploi que pour eau et nourriture ; remplacement de formulations telles que « manquent de précarité de logement ».
- **T1/T2 partiel** : le panneau civique français emploie le « vous » ; retrait de plusieurs formulations parlant de « vrais » PNJ ou des règles de développement dans les quatre langues.
- **K8** : l'écoute d'un habitant ne demande plus une traduction inexistante `council.civic.gift.listen`.
- **Charte** : le parrain n'est pas un *fondateur* ; son rôle clandestin ne lui confère pas un siège d'office, sans nier la candidature exceptionnelle autorisée par le canon v0.2.101.

### Contrôles

- Nouveaux tests unitaires dédiés au remboursement exact, aux dossiers répétés, aux convocations, aux finances du juge, à la candidature publique, au vote de présidence, aux traductions et à la continuité narrative.
- Reprise des tests historiques dont les assertions exigeaient encore une décision sous trois jours ou la perte de jetons refusés.
- Scénario Chromium supplémentaire `--focus hotfix103` pour les plaintes, l'appel et la publication du Conseil.

## Non résolu dans ce jalon

Les audits identifient d'autres enjeux qui exigent des campagnes comparables plutôt qu'un changement sans mesure : difficulté du nouvel arrivant, accès aux récits et deuils, taux de réussite de la cooptation, préférences politiques, latence des hooks et performances Android, homogénéité littéraire des quatre langues, présence du parrain dans l'ancien scénario `venues`, sauvegardes F5 sur vraie origine HTTP, cotes et comportements narratifs sur des milliers de graines. Certains points du rapport v0.2.100 ont été corrigés avant v0.2.102 et ne doivent pas être réparés à nouveau sur une hypothèse ancienne.

Ce changelog décrit une première tranche de corrections vérifiées, et non la clôture exhaustive des deux audits.
