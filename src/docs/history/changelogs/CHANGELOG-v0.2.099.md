# SOUPIR: The Bastion - v0.2.099 (politique publique et dialogues)

**Base officielle : v0.2.098.** Aucun changement du canon du Conseil a sept sieges.

## Discussions politiques situees

- Au Conseil, lorsqu'une proposition est en debat, le joueur peut poser une question a un conseiller effectivement present pendant les heures de permanence. Une discussion prend 15 minutes et ne peut etre rejouee indefiniment pour la meme personne et la meme proposition.
- La reponse suit les convictions reelles et le temperament du conseiller (prudent, strict ou compatissant), plutot qu'un discours uniforme. Un dossier de crise fonde sur des habitants reels peut etre evoque, sans attribuer de fausses observations. Un ancien accord rompu sur ce sujet peut etre evoque s'il est documente.
- Pendant une vacance, un candidat PNJ physiquement present peut decrire sa position sur un des huit axes. Ces echanges ne donnent aucun siege, aucune voix supplementaire et aucun renseignement secret.

## Campagnes publiques autonomes

- Avant la cooptation, un candidat PNJ peut prendre la parole au marche, au restaurant communal, dans les Quartiers bas, a la Maison du Conseil ou a la salle des Assemblees, **seulement** s'il y est deja present en meme temps qu'au moins deux habitants adultes reels.
- Les auditeurs sont des PNJ existants, leurs lieux ne sont jamais modifies et un conseiller n'est influence que s'il a personnellement assiste au discours (modificateur borne entre -3 et +4 lors de la cooptation).
- Les evenements alimentent le journal social existant. Douze reunions publiques au maximum subsistent en memoire politique pour une duree maximale de 180 jours, afin de rester visibles apres une cooptation. Le dossier de vacance conserve au plus huit reunions. Pas de nouveau systeme de foule.

## Ruptures d'alliances et memoire

- Un pacte issu de votes communs peut se rompre lorsque ses deux signataires expriment des votes opposes **sur le meme domaine**. Une abstention ou un desaccord sur une autre mesure ne le rompt pas.
- La rupture est rattachee a la proposition votee et empêche un nouveau pacte equivalent entre les deux conseillers pendant 21 jours. Les ruptures conservees sont bornees et expirees a 180 jours.
- Aucun score de popularite unique ne permet de gagner automatiquement un mandat. Les conseillers conservent leurs convictions et les sept sieges.

## Technique et limites

- Extension du module politique deja existant (`CouncilPolitics099`) ; cinq nouveaux modules JS, quatre langues (fr/en/es/hu) et tests de regression.
- Le joueur ne voit une opinion individuelle qu'apres la discussion ; lire le panneau ne l'enregistre pas. La liste publique des reunions n'affiche pas de personnes inventees.
- Les reunions demeurent opportunistes ; un monde peut n'en produire aucune. Il n'existe pas d'election generale obligatoire, et le joueur peut ignorer la carriere politique.
- La version integre de nouveaux tests Node et un test Chromium cible. Les scenarios J365 avec joueur actif et Android natif restent hors certification tant qu'ils ne sont pas executes entierement.
