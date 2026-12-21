# v0.4.0 — Un Bastion plus noir, et qui se souvient

Cette version regroupe le travail prévu pour la v0.3.94 et le passage en v0.4.0. Les conceptions détaillées sont dans `docs/current/CRISES-VILLE.md` et `docs/current/DROGUE-EMPRISE.md`.

## Racolage
- Tarifs nettement plus hauts, et des risques à la hauteur : clients violents, proches de clients mariés (y compris à tort), maladies vénériennes, fausses accusations de vol, vol possible dans la chambre (agilité et fourberie), descentes de garde.
- Gardes exigeants : céder les fait revenir plus nombreux, jusqu'à l'agression.
- Maison proposée par la pègre (25 jetons, 20 % pour le réseau), avec la notoriété comme avantage du métier.
- Difficile plus dur ; Impossible réglé pour que 6 parcours sur 10 survivent.

## Drogue côté joueur
- Un joueur accro est exploité par ses dealers (prix, faveurs).
- Le joueur peut devenir dealer et prédateur : saigner un client, lui faire crédit, le faire voler, exiger son corps, obtenir une promotion, couper ses fioles.
- Règlements de comptes : proches qui se plaignent, chantage, dénonciations ; fausse drogue vendue au joueur, découverte plus tard dans l'inventaire.

## Crises du Bastion
- Onze crises : pénurie d'eau, toux grise, froid noir (soleil voilé par la cendre), jours de colère, tempête de cendre, Mange-Fer, criquets, Rondes, Frelons-fumée, vipères de suie, Tisseurs gris, et les sabotages de la Racine.
- Annoncées, suivies et closes par la gazette et les rumeurs ; fermetures de lieux pendant les invasions.

## Encyclopédie et exploits
- La bibliothèque devient l'Encyclopédie : romans et bestiaire. Le bestiaire se découvre en jouant (19 créatures).
- 71 exploits, dont les crises, les sommets de métier et les morts.

## Habitants
- Chaque habitant est créé à partir d'un portrait de la banque (sexe, âge, quartier, apparence). Tous les portraits servent avant qu'un visage soit porté deux fois.
- Les habitants sont des femmes ou des hommes ; l'option intersexe est retirée de la création du personnage.
- Toute mort laisse un vide : deuil, veuvage, orphelins, revenu perdu.
- Le parrain est choisi parmi les visages des hauts quartiers. Quand il tombe, son lieutenant lui succède et chacun monte d'un cran.
- Le bar de la pègre emploie des hommes comme des femmes ; les textes s'accordent avec chaque personne.

## Un monde qui se souvient (nouveau en v0.4.0)
Les actes du joueur dans les crises, le trafic de drogue et le racolage passent maintenant par la mémoire sociale qui existait déjà (`setup.WorldMemory`, `50-npc/48y-world-memory.js`) :
- la personne concernée garde l'acte en mémoire (gratitude, rancune, emprise ou respect) ;
- un acte public est vu par un ou deux adultes présents ; un acte privé (une chambre, un vol de nuit) ne l'est pas ;
- quelques jours plus tard, la personne revient en parler en conversation ;
- les témoins le racontent à leurs proches, sauf l'emprise, qui reste un secret entre deux personnes ;
- une mort causée par le joueur (eau refusée, affamé envoyé aux Rondes) reste dans la mémoire de la famille.

44 actes sont concernés, nommés dans les 4 langues (`50-npc/48z-world-memory-copy*.js`).

## Des expéditions vivantes (nouveau en v0.4.0)
Le moteur d'expédition existant reçoit une couche de scènes (`85-expedition-yard/74b-expedition-crew-acts.js`) et leurs suites au Bastion (`76-expedition-crew-aftermath.js`). Elles ne se jouent que sur les vraies expéditions ; le laboratoire de test ne change pas.

**Les compagnons agissent selon leur vraie vie.** Leurs motifs sont lus sur l'habitant au départ : dettes, dépendance, appartenance à la pègre, rancune, peur, dévouement. Au plus deux scènes par expédition :
- un endetté vole dans le chargement : le couvrir, le confronter ou le signaler au chef du chantier ;
- un accro est en manque : lui donner une dose, l'aider à tenir, le garder sous surveillance ;
- un membre de la pègre marque la route à la craie : le confronter (il s'enfuit), préparer l'équipe, ou laisser faire ; une embuscade suit ;
- un compagnon apeuré déserte dans la nuit : le rattraper ou le laisser partir ;
- un compagnon dévoué peut prendre un coup mortel destiné à un ami, parfois au prix de sa vie.

**Les morts pèsent.** Un compagnon mourant dit ses derniers mots, selon sa vie (enfants, conjoint, deuil, dettes). On ramène le corps, on l'enterre sur place ou on le laisse. De retour au Bastion, un proche attend la nouvelle : dire la vérité, adoucir, donner 10 jetons de sa paie, ou se dérober. Chaque choix reste dans la mémoire de la famille.

**Le trajet a ses choix.** Les convois choisissent leur route (l'ancienne, les ravins plus courts et plus dangereux, le détour plus sûr). Les longues expéditions ont un bivouac (partager les vivres, se servir d'abord, donner sa part) et un tour de garde (soi-même, un compagnon, personne). La faim et la fatigue suivent le joueur au retour.

**La pègre sur la route.** Un membre de la pègre engagé sur un convoi peut porter un paquet (payé au retour, ou trouvé à la fouille du relais) ou vendre l'itinéraire : l'embuscade arrive pendant qu'il est à bord, et il choisit de faire poser le chargement, de simuler un combat ou de se battre pour de vrai. Au bar des bas quartiers, la pègre propose aussi tous les cinq jours d'escorter un convoi qui paie sa protection, ou d'en piller un : épargner les chauffeurs, les tabasser, ou tuer celui qui résiste. Un convoi pillé fait monter les prix et passe dans la gazette.

Les compagnons partis reviennent quelques jours plus tard. 24 nouveaux actes entrent dans la mémoire des habitants, dans les 4 langues (`77-expedition-crew-acts-copy*.js`).

## Confort de lecture
- La taille du texte propose maintenant « Petite » (90 %) et « Très petite » (80 %), en plus de Normale, Grande et Très grande.
- Nouvelle option « Mise en page compacte », désactivée par défaut : moins d'espace entre les paragraphes, les blocs et les choix, pour qu'une longue scène tienne mieux sur un écran de portable. La mise en page habituelle ne change pas.
- Corrigé : le réglage de taille du texte restait en anglais dans la fenêtre des options.

## Voix des habitants et comptes rendus de travail
- La voix dominante d'un habitant (chaleureuse, sèche, réservée, directe, anxieuse) choisit désormais environ la moitié de ses répliques ordinaires, contre moins d'un tiers avant (`setup.NPC.VOICE_SHARPNESS`).
- Chaque habitant peut avoir un tic de langage tiré de son caractère et de son âge : jurons, aîné qui fait la leçon, enfant qui tripote ses poches, cynique à l'humour noir, méfiant qui demande « pourquoi tu demandes ? », soupirs, rire nerveux. Il apparaît dans environ un tiers de ses répliques (`50-npc/40b-npc-speech-tics.js`, textes `setup.NPC.SPEECH_TICS`).
- Les répliques sur ce que vit l'habitant suivent aussi sa voix (`setup.NPC.LIVED_VOICE_TAGS`).
- Variantes de textes : une clé `cle~2`, `cle~3` donne d'autres formulations du même résultat ; le jeu en change chaque jour. Une variante peut nommer un collègue présent (`{colleague}`, accord `[[colleague|…|…]]`), et elle est écartée s'il n'y a personne.
- 65 nouvelles formulations de fin de service, en 4 langues : forge, réparation, presses, découpe, insectes, cantine, entrepôts, infirmerie, caserne, et les emplois de la cantine, des entrepôts, de l'infirmerie, des bas et hauts quartiers.

## Émotions, humour noir et accords
- Les marqueurs d'accord `[[role|m|f]]` s'accordent désormais tout seuls quand le rôle est le prénom d'un habitant (`setup.residentSexByName`), sans que le code ait à fournir son sexe.
- « La personne » (126 occurrences comme sujet) a été remplacée par « il » / « elle » accordé, ou par le prénom, dans 66 textes français et 16 textes espagnols, avec les accords qui suivent (venu/venue, surpris/surprise, désolé/désolée…).
- Les annonces de décès pendant les crises s'accordent avec la personne morte (« est morte », « retrouvée gelée »).
- Nouvelles variantes, en 4 langues : repas, eau, Ronde, sommeil, repos, réveil à l'infirmerie, mort du personnage, repas de la cuisinière des bas quartiers. Elles ajoutent de l'humour noir de survivant et des moments d'émotion (un rêve d'avant le Bastion, une main qui tenait la vôtre à l'infirmerie).
- Ton des scènes : une clé `cle@hard` ou `cle@soft` donne la même scène racontée par un habitant dur ou doux. Le jeu choisit seul, d'après le caractère de l'habitant nommé dans le texte (`setup.residentTone` : agressivité, empathie, traits colérique, dominateur, gentil, généreux…). Environ un tiers des habitants sont durs, un quart doux, les autres gardent le texte habituel. Un code peut aussi forcer le ton avec `{ tone: "hard" }`.
- Versions dure et douce, en 4 langues, des 7 scènes où un habitant vient vers le joueur : aide spontanée, offre de service, prêt, rappel d'un service dû, dette réclamée, rancune, avance amoureuse.
