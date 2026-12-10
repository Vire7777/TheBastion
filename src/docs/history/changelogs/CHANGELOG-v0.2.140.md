# SOUPIR: The Bastion — v0.2.140 — respect et partage a l'atelier

- L'estime acquise par les dons a la reserve collective est maintenant calculee a partir du solde net (pieces donnees moins pieces reprises/utilisees), et non des passages repetes de seuils. Le don et le retrait de la meme piece annulent l'effet social ; impossible de farmer le respect.
- Le bonus/malus attribuable au seul partage reste borne a +/-20 points de **respect** par artiste reel, sans augmentation artificielle de confiance, d'affection ou de familiarite. +20 demande 100 dons nets ; -20 correspond a 30 pieces nettes prises.
- Progression positive: 1 point de respect pour 5 pieces nettes donnees, maximum +20. Progression negative plus rapide: -floor(20 * deficit / 30), maximum -20.
- Avertissement a -15 pieces nettes, exclusion de sept jours a -30 apres avertissement. Les dons peuvent compenser les prelevements. Apres une exclusion, les artistes autorisent le retour a l'atelier mais la dette de materiaux n'est pas oubliee.
- Les effets de la reserve s'appliquent uniquement aux artistes presents dans l'atelier ou lorsqu'ils y retrouvent le joueur; ils ne savent pas instantanement ce qui se passe en leur absence.
- La reserve physique reste limitee a 48 pieces. Les artistes qui travaillent utilisent egalement des materiaux communs pour leurs propres oeuvres, tout en preservant une petite reserve et les composants rares; cela libere de la place pour de nouveaux dons et rend atteignable la progression a 100 pieces.
- Sauvegardes v139: migration en douceur du solde anciennement plafonne en utilisant le compte exact des dons, prelevements et pieces consommees. Pas de reset des relations ni des objets, ni des autres mecanismes du jeu.
- Textes d'introduction a la reserve mis a jour en FR / EN / ES / HU. Suites de regression ajoutees et tests v139 adaptes aux nouveaux seuils.
