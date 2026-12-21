"use strict";

/* Infirmary Copy — FR. */

setup.InfirmaryAdmission = setup.InfirmaryAdmission || {};
setup.InfirmaryAdmission.copy = setup.InfirmaryAdmission.copy || {};

setup.InfirmaryAdmission.copy.fr = {
        missed: [
            "À l’accueil, l’aide vous reconnaît presque aussitôt.",
            "« Vous, vous étiez déjà là. »",
            "Un doigt descend le long d’une planche couverte de marques, s’arrête, puis le regard remonte vers vous.",
            "« On a crié votre nom. Personne n’a répondu. Votre tour est passé. »",
            "Son doigt désigne les bancs.",
            "« Asseyez-vous. Vous reprenez depuis le début. Une place dans la file, on ne la gaspille pas deux fois. »"
        ],
        waits: [
            [
                "Vous gardez votre place sur le banc, les mains posées sur votre paquet.",
                "Une demi-heure passe au rythme des noms appelés, des rideaux tirés et des bassines vidées. Plus bas, le Bourdon fait légèrement trembler les montants de la tente. Personne ne prononce votre nom."
            ],
            [
                "Les bancs se vident puis se remplissent à nouveau.",
                "Une femme entre en soutenant un homme dont la botte laisse une traînée sombre. On les fait passer avant vous. Quelqu’un proteste jusqu’à ce qu’un aide lui demande s’il préférerait que l’homme se vide de son sang à côté de lui."
            ],
            [
                "Vos jambes commencent à s’engourdir.",
                "Quelqu’un apporte une lampe supplémentaire, bien qu’il ne fasse pas encore nuit. Sous cette lumière, les taches anciennes de la toile paraissent presque noires."
            ],
            [
                "Sous la tente, vous perdez le compte des heures.",
                "On appelle encore deux personnes. Pas vous."
            ],
            [
                "Une bassine se renverse derrière un rideau. Quelqu’un jure. Une autre personne rit une fois. Dehors, un chariot chargé de plaques de mycélium mouillées gémit en passant.",
                "Vous changez de position sur le banc dur et continuez d’attendre."
            ],
            [
                "L’air devient plus lourd à mesure que de nouveaux corps s’entassent sous la toile.",
                "Un aide passe avec des bandages humides sous un bras et deux bols intacts de pâtée d’insectes sous l’autre. Il ne vous regarde pas."
            ]
        ],
        exhaustedObservations: [
            "Vous continuez de regarder autour de vous, mais vos yeux finissent par glisser sur tout sans rien retenir.",
            "Les malades attendent, les soignants courent. Les mêmes plaintes reviennent, couvertes par le cliquetis des instruments."
        ],
        called: [
            "Un rideau est brusquement écarté.",
            "L’aide qui vous avait montré les bancs tient maintenant votre dossier entre deux doigts. Un coup d’œil au nom, un autre à votre visage.",
            "« {name} ? »",
            "Vous vous levez.",
            "« Derrière la toile. Et prenez vos affaires, personne ne vous les gardera. »",
            "Plusieurs têtes se tournent sur votre passage. Une femme claque la langue : un nouveau, appelé avant elle. Son voisin, lui, se glisse déjà à la place encore tiède que vous laissez."
        ],
        observations: [
            [
                "À quelques bancs de vous, un jeune chasseur garde les deux bras tendus devant lui, incapable de les laisser toucher son torse.",
                "Ses manches ont été découpées jusqu’aux épaules. Sous les compresses humides, sa peau apparaît rouge, brillante et irrégulière. Une odeur acide persiste autour de lui malgré les seaux d’eau sale alignés sous le banc.",
                "« Elle a explosé de nulle part », répète-t-il. « Elle avait même pas commencé à gonfler. »",
                "La soignante ne répond pas. Elle retire une nouvelle compresse, la jette dans une bassine métallique et lui ordonne de ne plus bouger."
            ],
            [
                "Un enfant est assis sur une table, les jambes nues suspendues dans le vide. Ses bottes reposent à quelques pas, fendues et noircies comme si quelqu’un avait essayé de les arracher avec un couteau.",
                "Une femme nettoie délicatement les brûlures autour de ses chevilles.",
                "L’enfant ne pleure pas. Il serre un petit bout de bois entre ses doigts et, toutes les deux minutes, demande quand il pourra retourner au travail.",
                "Chaque fois, la femme répond « Pas demain » sans lever les yeux de ses chevilles. Il n’a pas encore pensé à demander pour après-demain."
            ],
            [
                "Deux chasseurs ont transporté leur compagnon jusqu’à l’infirmerie sur une porte arrachée à ses gonds.",
                "L’homme est couché sur le ventre, des éclats noirs plantés dans le dos et les épaules. L’un des chasseurs jure que ce sont des bouts de carapace, projetés quand la Ronde a explosé.",
                "L’autre soutient que c’est de la roche. Ils en sont au moins à leur troisième tour de la question.",
                "Au-dessus du dos, la pince s’immobilise. « Si vous voulez vous disputer, c’est dehors. » Aucun des deux ne bouge."
            ],
            [
                "Un homme massif est assis près de l’entrée, son tablier de cuir encore couvert de suie.",
                "Sa main droite repose entre deux planchettes maintenues par des bandes de tissu. Les doigts ont gonflé au point de ne plus sembler lui appartenir.",
                "Il répète que la presse n’aurait jamais dû céder.",
                "La femme qui l’accompagne lui rappelle que ça fait des semaines qu’elle lui dit de changer la pièce. « Elle tenait encore », proteste-t-il. « Visiblement non. »"
            ],
            [
                "Une femme aux cheveux très courts est allongée sur une table trop petite pour elle. Une coupure profonde traverse son flanc sous plusieurs couches de tissu sombre.",
                "Deux personnes tentent d’en retirer de minuscules fragments de métal.",
                "Pendant ce temps, elle leur explique comment démonter la machine qui l’a blessée, quelle conduite fermer et quelle roue ne surtout pas toucher.",
                "Une soignante lui ordonne de se taire. Elle attend trois secondes avant de reprendre ses explications."
            ],
            [
                "Un homme est étendu sur le sol, une jambe maintenue légèrement surélevée par un sac de toile.",
                "Son pied a pris une couleur inquiétante. Il raconte qu’une caisse de pièces métalliques lui est tombée dessus après qu’une corde a cédé.",
                "Son contremaître, debout à côté, répète que la corde avait été vérifiée le matin même.",
                "Le blessé tourne lentement la tête vers lui. « C’est toi qui l’as vérifiée. » Le contremaître se tait d’un coup."
            ],
            [
                "Une ouvrière de la manufacture du mycélium tient un linge humide contre le côté de son visage.",
                "Une canalisation aurait éclaté pendant le nettoyage d’une cuve. La vapeur lui a brûlé la joue, le cou et une partie de l’épaule.",
                "Elle demande surtout si elle pourra retourner travailler avant la fin de son service.",
                "« Vous n’y retournez pas aujourd’hui », dit le soignant. Pour la première fois depuis qu’elle est entrée, elle a l’air d’avoir peur."
            ],
            [
                "Un éleveur d’insectes est assis seul au bout d’un banc.",
                "Son visage est gonflé, l’un de ses yeux presque entièrement fermé. De petites marques rouges couvrent ses bras et remontent jusque sous son col.",
                "« D’habitude, ils sont pas méchants », assure-t-il.",
                "Son voisin de banc lui demande combien l’ont piqué. Il réfléchit longtemps. « J’ai pas eu le temps de compter. »"
            ],
            [
                "Un homme maintient sa tête inclinée sur le côté pendant qu’une infirmière approche une petite pince de son oreille.",
                "« Ne bougez pas. » « Je ne bouge pas. » « Vous bougez depuis que vous êtes entré. »",
                "Après plusieurs essais, elle retire un insecte sombre qui gigote encore. L’homme le fixe, la bouche ouverte.",
                "L’infirmière, elle, l’examine avec intérêt avant de le déposer dans un petit bocal. « Vous pouvez partir. » « Et lui ? » « Lui reste ici. »"
            ],
            [
                "Un jeune cuisinier garde les deux mains plongées dans un seau d’eau.",
                "Une marmite de bouillon s’est renversée sur ses avant-bras quand un pied de table a lâché. Il ne parle que du bouillon.",
                "« Il y en avait pour quarante personnes », répète-t-il.",
                "La soignante lui demande s’il ressent encore ses doigts. Il remue lentement les mains sous l’eau. « Oui. Mais il n’y aura rien pour le second service. »"
            ],
            [
                "Plusieurs lits ont été isolés derrière une toile supplémentaire.",
                "Vous n’en voyez que les pieds, quelques silhouettes et les ombres de ceux qui s’en occupent. Une toux sèche revient à intervalles réguliers, bientôt suivie par une seconde, puis une troisième.",
                "Une bassine est emportée. Quelqu’un demande davantage d’eau.",
                "La réponse tombe aussitôt : « Il n’y en a plus. »"
            ],
            [
                "Un récupérateur tremble sous trois couvertures malgré la chaleur étouffante de la tente.",
                "Ses compagnons jurent qu’il allait très bien quand ils ont passé la porte du bastion. Lui assure qu’il a juste froid et qu’il repart demain matin.",
                "Une soignante pose la main sur son front, puis la retire presque aussitôt.",
                "« Vous n’irez nulle part. » Il tente de protester, mais ses dents claquent trop fort pour former une phrase."
            ],
            [
                "Quatre personnes occupent à elles seules toute une rangée de bancs.",
                "Elles sont courbées en avant, les bras serrés contre leur ventre, et se relaient pour utiliser la même bassine.",
                "L’une d’elles accuse la viande du restaurant commun. Une autre accuse la sauce. La troisième affirme qu’elle n’a mangé ni viande ni sauce.",
                "La quatrième lève faiblement un doigt. « C’était peut-être l’eau. » Plus personne ne parle. Au bout du banc, quelqu’un repose sa gourde sans bruit."
            ],
            [
                "Une femme respire à travers un morceau de tissu humide.",
                "Elle a passé la journée sur les remparts pendant une chute de cendre particulièrement dense. Sa gorge est irritée, ses yeux gonflés et chaque respiration produit un léger sifflement.",
                "Le soignant lui demande où était son masque. « On l’a donné à quelqu’un d’autre. »",
                "« Alors trouvez qui », répond-il. « Et dites-lui qu’il vous doit une paire de poumons. »"
            ],
            [
                "Un garde tient sa veste ouverte pendant qu’on examine une cicatrice sur son ventre.",
                "La plaie était refermée depuis des mois ; elle s’est rouverte à l’entraînement. Il assure qu’il ne sent presque rien.",
                "Le soignant appuie légèrement autour de la cicatrice.",
                "Le garde pâlit et saisit le bord de la table. « Presque rien », répète-t-il entre ses dents."
            ],
            [
                "Un homme au visage déformé par un gonflement tient sa joue entre ses mains.",
                "Il prétend que sa dent ne lui faisait pas mal la veille. « Une infection comme ça ne pousse pas en une nuit », lui répond-on sans lever les yeux.",
                "« Vous allez devoir l’enlever ? » « Oui. » « Maintenant ? »",
                "« Non. J’attends qu’elle tombe toute seule pendant qu’on discute. » L’homme hoche la tête, rassuré."
            ],
            [
                "Un garde se tient très droit sur son banc, le nez de travers.",
                "Il assure être tombé dans un escalier. Son collègue, debout derrière lui, tente de dissimuler un sourire.",
                "La soignante examine les marques sur ses phalanges. « L’escalier s’est défendu ? »",
                "Le garde ne répond pas. Son collègue sort en vitesse, et le rire éclate de l’autre côté de la toile."
            ],
            [
                "Un ouvrier énumère ses maux : des vertiges, les jambes en coton, une faiblesse partout. Impossible de travailler, dit-il.",
                "La soignante lui pose plusieurs questions, vérifie ses yeux, sa respiration et son pouls. « Depuis quand n’avez-vous pas dormi ? » « Deux jours. »",
                "« Et pourquoi êtes-vous venu ici plutôt que chez vous ? » L’homme hésite. « Mon contremaître ne croit pas au sommeil. »",
                "La soignante griffonne quelques mots sur une bande de papier. « Dites-lui que l’infirmerie, elle, y croit. »"
            ],
            [
                "Un chasseur attend avec une blessure à l’épaule, pas bien grave.",
                "Il ne semble pourtant pas entendre les questions qu’on lui pose. Son regard reste fixé sur un point au-delà de la toile de la tente.",
                "Son compagnon parle à sa place. Ils sont partis à quatre. Ils sont revenus à deux.",
                "On cesse de lui demander de raconter. La soignante travaille en silence et laisse le compagnon assis tout contre lui."
            ],
            [
                "Un homme âgé se tient devant une infirmière, son chapeau serré contre sa poitrine.",
                "« Est-ce que le train est déjà parti ? » L’infirmière ferme les yeux un court instant. « Il n’y a pas de train, Marek. » « Alors pourquoi suis-je à la gare ? » « Vous n’êtes pas à la gare. Vous êtes à l’infirmerie. »",
                "Il regarde les lits autour de lui comme s’il les découvrait. « Je suis malade ? » « Non. Vous vous êtes encore perdu. » « Je dois voir le médecin ? » « Vous devez rentrer chez vous. Votre maison est derrière le restaurant, deuxième ruelle à gauche. »",
                "Marek réfléchit, puis lui demande si elle connaît une certaine Alina. L’agacement disparaît brièvement du visage de l’infirmière. « Oui, Marek. Je la connaissais. » Elle lui remet doucement son chapeau sur la tête, appelle un jeune aide et lui demande de le raccompagner.",
                "Avant de partir, Marek se retourne. « Est-ce que le train est déjà parti ? » L’infirmière expire lentement. « Pas encore. Vous avez tout votre temps. »"
            ],
            [
                "Un jeune coureur de Rondes est assis parmi les blessés. Il n’a pas une égratignure.",
                "Ses vêtements sont intacts, mais ses mains restent plaquées contre ses oreilles. Chaque cliquetis métallique le fait sursauter. Une soignante lui a déjà demandé trois fois s’il était blessé. Trois fois, il n’a pas répondu.",
                "Il finit par murmurer qu’ils étaient partis à plusieurs. Il a vu la première de ses camarades transpercée sous les côtes. Les autres ont été happés, traînés au sol puis vidés avant même de pouvoir crier.",
                "« J’étais juste à côté, dit-il. Elles ont pris tout le monde sauf moi. » La soignante lui répète qu’il est désormais en sécurité. Il fixe le sol comme si ce mot ne voulait plus rien dire."
            ],
            [
                "Une femme est allongée sur une table, un bras maintenu au-dessus d’une bassine métallique.",
                "Un filament de Crocheuse sectionné reste enroulé autour de son avant-bras. Ses écailles rouges, jaunes et noires luisent sous les lampes, et sa pointe a traversé la chair de part en part.",
                "Elle raconte qu’une Ronde a explosé près de leur convoi. Une roue de camion a été touchée, le camion a dérapé, et la plupart des passagers étaient encore coincés dedans quand les Crocheuses sont arrivées.",
                "Elle a tranché le filament elle-même, au ras du bras. « Personne ne tire dessus », ordonne un chirurgien. Elle n’écoute pas. Elle répète que personne d’autre n’est sorti du camion."
            ],
            [
                "On transporte un homme dont le ventre est ouvert par une plaie béante, maintenue fermée par des linges imbibés et deux mains tremblantes.",
                "« Des Ignifères », souffle-t-il. Sur le banc voisin, quelqu’un demande ce que c’est.",
                "« Des petits lézards », répond la femme qui l’accompagne. « Des écailles, des dents, et plus rapides que le vent. Vous les voyez immobiles, et la seconde d’après ils sont sur vous. »",
                "Le blessé tente d’ajouter quelque chose, mais la soignante appuie une nouvelle compresse contre son ventre et lui ordonne de garder son souffle."
            ],
            [
                "Deux récupérateurs apportent une femme inconsciente sur un brancard de toile.",
                "Sa respiration est lente, ses doigts sont froids et une légère odeur sucrée reste accrochée à ses vêtements. L’un des récupérateurs explique qu’ils l’ont trouvée étendue dans un champ de Mange-Douce.",
                "« Elle peut encore être sauvée ? » demande l’autre.",
                "Le médecin regarde ses pupilles et prend son pouls. « Ça dépend combien de temps le champ l’a gardée. Je vais essayer. » Le brancard disparaît derrière un rideau avant que quiconque pose une autre question."
            ],
            [
                "Un groupe de cinq personnes revient de l’extérieur. Toutes sont vivantes, mais aucune ne peut tenir debout sans aide.",
                "Leurs visages et leurs mains sont couverts de petites plaies brûlantes. Elles parlent toutes en même temps de brindilles qui auraient rampé sur leurs couvertures, se seraient glissées sous leurs vêtements et les auraient mordues chaque fois qu’elles tentaient de les arracher.",
                "Un vieil homme qui attend non loin écoute leur récit, puis affirme calmement qu’il doit s’agir de Cendriers. Il conseille aux soignants d’examiner chaque couture et de brûler tout ce qui bouge encore.",
                "L’un des membres du groupe se met à pleurer. Un autre jure qu’aucun d’entre eux ne remettra jamais les pieds dehors. Cette fois, personne ne rit de cette promesse."
            ],
            [
                "Deux découpeurs de Rondes amènent une femme enveloppée dans la toile cirée utilisée sur le plancher de découpe.",
                "Une presse a écrasé une poche d’acide à l’intérieur d’une Ronde récoltée. La projection s’est glissée sous son gant et sa manche, brûlant un trajet du poignet presque jusqu’au coude.",
                "L’un des découpeurs affirme que la poche avait déjà été vidée. « Alors soit on l’a mal inspectée, soit quelqu’un a menti pour ne pas ralentir la chaîne », répond le médecin.",
                "Ils découpent le gant et la manche, puis versent sur le bras de l’eau propre, celle qu’on ne gaspille jamais. La femme mord si fort la lanière de cuir entre ses dents qu’elle la traverse."
            ],
            [
                "Un homme maigre est couché sur un banc, une gourde d’eau de mycélium trouble toujours serrée dans la main.",
                "Ses pupilles sont dilatées, sa respiration beaucoup trop lente et un sourire heureux reste sur son visage malgré les claques de l’aide.",
                "« Combien ? » demande-t-elle. Son ami regarde le sol. « Assez pour qu’il cesse d’avoir peur des Crocheuses. »",
                "L’aide lui retire la gourde. « Espérons alors qu’il se souvienne d’avoir peur de ne plus respirer. »"
            ],
            [
                "Un récupérateur a posé une masse translucide et faiblement lumineuse dans une marmite couverte d’une grille métallique.",
                "De petits insectes restent suspendus à l’intérieur, certains intacts, d’autres déjà dissous en fils pâles. D’après le récupérateur, c’est un morceau de Verrier : il a tenu tout un essaim à distance de son camp.",
                "Le médecin refuse d’y toucher. « Portez ça au Conseil, aux chimistes ou au feu. Mais pas à côté de mes patients. »",
                "Quelque chose bouge dans la masse. La marmite est immédiatement emportée."
            ],
            [
                "Un employé des cuisines attend, la lèvre fendue et un œil qui gonfle. Aucune machine ne fait ce genre de blessure.",
                "On l’a accusé d’avoir allongé la pâtée d’insectes et volé la portion mise de côté. La ration manquante a ensuite été retrouvée sous une étagère cassée.",
                "« Quelqu’un s’est excusé ? » demande un aide en nettoyant la coupure. L’employé rit puis grimace.",
                "« Ils ont arrêté de me frapper. Apparemment, ça compte. »"
            ],
            [
                "Un garde et un porteur se disputent au-dessus d’un nouvel arrivant inconscient, dont les côtes se soulèvent de travers.",
                "Le garde affirme que l’étranger a attaqué le premier. Le porteur dit que trois habitants l’ont coincé après la disparition d’un jeton de ration.",
                "Personne ne sait où se trouve le jeton. Personne ne fouille les habitants.",
                "Le médecin chasse les deux témoins. « Je répare les poumons. Le Conseil réparera ses mensonges. »"
            ]
        ]
    };

/* Consolidated infirmary interface text (FR). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "infirmary.action.enterExamination": "Passer derrière le rideau",
    "infirmary.action.observe": "Regarder autour de vous",
    "infirmary.district.action.leave317": "Quitter l’infirmerie et revenir à la carte du Bastion",
    "infirmary.queue.note": "Attendez ici jusqu’à ce que l’on vous appelle. Vous pourrez observer ce qui se passe autour de vous.",
    "infirmary.reception.missed.friendly.1": "L’aide de l’accueil vous reconnaît et, au lieu de vous sermonner, soupire comme quelqu’un qui en a vu d’autres.",
    "infirmary.reception.missed.friendly.2": "« Vous avez raté votre tour. Rasseyez-vous, et cette fois, restez là où je peux vous trouver. »",
    "infirmary.reception.missed.cold.1": "L’aide de l’accueil vous reconnaît tout de suite, et son visage se ferme.",
    "infirmary.reception.missed.cold.2": "« Vous avez quitté la file. Votre tour est passé. Au bout, maintenant. »",
    "infirmary.reception.called.friendly": "Un bref signe de tête dans votre direction, presque un encouragement.",
    "infirmary.reception.called.cold": "L’aide de l’accueil a votre dossier en main et ne prend pas la peine de lever les yeux. Un coup de menton vers le rideau."
});

/* Post-prologue infirmary district (FR). */
Object.assign(setup.translations.fr, {
    "infirmary.district.description.1.1": "L’infirmerie sent le linge bouilli, le vieux sang et la cendre humide. Des aides circulent entre les bancs, une bassine contre la hanche.",
    "infirmary.district.description.1.2": "Sous chaque toux et chaque plainte étouffée, le Bourdon traverse les cadres des lits comme un second pouls.",
    "infirmary.district.description.2.1": "Le retour d’une expédition a rempli l’entrée de manteaux déchirés et de visages gris. Les moins blessés doivent rester debout.",
    "infirmary.district.description.2.2": "Un médecin essuie un couteau, regarde la file et demande qui peut encore attendre sans mourir.",
    "infirmary.district.description.3.1": "La vapeur monte d’une cuve où des bandages sont bouillis pour servir une nouvelle fois. L’eau est déjà rose.",
    "infirmary.district.description.3.2": "Près des réserves verrouillées, un pharmacien compte les gouttes d’eau de mycélium diluée avec autant de soin que des jetons.",
    "infirmary.district.description.4.1": "Un patient brûlé par le carburant est maintenu tandis qu’un aide verse de l’eau sur la plaie. Son cri ne change rien à la file.",
    "infirmary.district.description.4.2": "Derrière un rideau, quelqu’un murmure au sujet des Ignifères, des Verriers et d’une patrouille revenue avec moins de gens que de noms.",
    "infirmary.district.description.5.1": "Les lits sont trop proches. Les fiévreux respirent le même air chaud que les ouvriers dont les poumons sont pleins de cendre.",
    "infirmary.district.description.5.2": "Une ligne de craie sépare les cas fongiques suspects des autres. Les aides l’enjambent cent fois par jour.",
    "infirmary.district.description.6.1": "La table du médecin disparaît sous les notes, les outils tachés et les demandes de matériel qui n’est jamais arrivé.",
    "infirmary.district.description.6.2": "Ici, soigner, c’est surtout choisir : qui aura du linge propre, qui aura l’eau de mycélium, qui gardera son lit une heure de plus.",
    "infirmary.district.description.7.1": "La pluie frappe la toiture rapiécée pendant qu’un porteur apporte un corps enveloppé dans un filet.",
    "infirmary.district.description.7.2": "La question du paiement attendra que le sang ralentisse.",
    "infirmary.district.description.8.1": "Pendant quelques minutes, rien ne tombe et personne ne crie. Puis une bassine heurte le sol, un corps se met à convulser et trois voix donnent trois ordres différents.",
    "infirmary.district.description.8.2": "Au fond de la salle, une aide qui venait de s’asseoir est déjà debout.",
    "infirmary.district.summary.activity": "Activité",
    "infirmary.district.summary.reputation": "Réputation dans le quartier",
    "infirmary.district.summary.wait": "Attente estimée",
    "infirmary.district.summary.supplies": "Réserves médicales",
    "infirmary.district.status.open": "Consultations ouvertes",
    "infirmary.district.status.emergency": "Urgences seulement",
    "infirmary.district.reputation.trusted": "De confiance",
    "infirmary.district.reputation.accepted": "Accepté",
    "infirmary.district.reputation.known": "Reconnu",
    "infirmary.district.reputation.unknown": "Méfiant",
    "infirmary.district.reputation.unwelcome": "Malvenu",
    "infirmary.district.reputation.despised": "Détesté",
    "infirmary.district.supply.adequate": "Suffisantes",
    "infirmary.district.supply.strained": "Sous tension",
    "infirmary.district.supply.critical": "Critiques",
    "infirmary.district.summary.waitValue": "Environ {minutes} min",
    "infirmary.district.group.care": "Soins et observation",
    "infirmary.district.group.care.description": "L’infirmerie soigne ce qu’elle peut et décide de ce qui peut attendre.",
    "infirmary.district.group.work": "Travailler à l’infirmerie",
    "infirmary.district.group.work.description": "Linge souillé, patients à porter, remèdes à compter : il faut bien que quelqu’un s’en charge.",
    "infirmary.district.group.incident": "Urgence en cours",
    "infirmary.district.group.incident.description": "Quelque chose tourne mal, là, maintenant. Si personne ne s’en mêle, tout le service va le payer.",
    "infirmary.district.action.treatments": "Demander des soins ou un examen",
    "infirmary.district.action.smallJobs": "Chercher un travail temporaire",
    "infirmary.district.action.applyCare": "Postuler dans l’équipe de soins",
    "infirmary.district.action.applyPharmacy": "Postuler à la pharmacie",
    "infirmary.district.action.workShift": "Prendre son service",
    "infirmary.district.action.hierarchy": "Consulter la hiérarchie",
    "infirmary.district.action.resign": "Démissionner",
    "infirmary.district.action.incident": "Réagir à l’urgence",
    "infirmary.district.action.incidentResolved": "Urgence résolue",
    "infirmary.district.sector.reception.action": "Observer le bureau d’accueil (30 min)",
    "infirmary.district.sector.curtains.action": "Inspecter les rideaux de soins (30 min)",
    "infirmary.district.sector.burns.action": "Inspecter le poste de lavage des brûlures (30 min)",
    "infirmary.district.sector.isolation.action": "Examiner les lits d’isolement (30 min)",
    "infirmary.district.sector.stores.action": "Inspecter les réserves médicales (30 min)",
    "infirmary.district.sector.recovery.action": "Observer les lits de repos (30 min)",
    "infirmary.district.result.inspect.reception": "Le panneau d’accueil est couvert de noms, de marques barrées et de priorités qui changent dès que quelqu’un saigne assez fort.",
    "infirmary.district.result.inspect.curtains": "Derrière les rideaux, l’intimité se résume à une bande de tissu rapiécé entre la douleur et le patient suivant.",
    "infirmary.district.result.inspect.burns": "Le poste des brûlures contient des bassines, des outils métalliques raclés et de l’eau de mycélium diluée réservée aux plaies acides ou au carburant.",
    "infirmary.district.result.inspect.isolation": "Les lits d’isolement sont séparés par de vieux draps. Fièvre, poumon de cendre et soupçon fongique sont traités comme un même danger jusqu’à preuve du contraire.",
    "infirmary.district.result.inspect.stores": "Les réserves contiennent du linge bouilli, des poudres amères, des flacons récupérés et une étagère verrouillée pour l’eau de mycélium.",
    "infirmary.district.result.inspect.recovery": "Les lits de repos ne restent jamais vides. Les patients partent dès qu’ils peuvent tenir debout, pas lorsqu’ils sont guéris.",
        "infirmary.district.followup.title": "État des blessures",
    "infirmary.district.followup.note": "Estimation indicative avec du repos. Manque de sommeil, faim, soif et efforts peuvent prolonger la guérison. Un soin ne fait pas disparaître immédiatement les blessures restantes.",
    "infirmary.district.followup.sequel": "La séquelle « {trait} » est permanente : elle ne disparaît pas avec la cicatrisation.",
    "infirmary.district.treatment.title": "Soins et examen",
    "infirmary.district.treatment.intro.injured": "Vous avez {count} blessure(s) active(s). L’infirmerie décidera encore de ce qui est assez urgent pour mériter ses réserves.",
    "infirmary.district.treatment.intro.illness": "Vous n’avez aucune plaie active, mais vous souffrez de la maladie suivante : {illness}. L’infirmerie peut vous examiner, traiter la maladie ou vous proposer un lit de repos.",
    "infirmary.district.treatment.intro.clear": "Vous n’avez aucune plaie active nécessitant un soin, mais l’infirmerie peut encore vous examiner ou vous donner un lit de repos.",
    "infirmary.district.treatment.assessment": "Demander un examen médical",
    "infirmary.district.treatment.assessment.description": "Attendre qu’un soignant examine votre respiration, vos plaies et votre état général.",
    "infirmary.district.treatment.dressing": "Nettoyer et bander les plaies",
    "infirmary.district.treatment.dressing.description": "Les plaies sont lavées et couvertes de linge bouilli. C’est un soin élémentaire, pas une guérison.",
    "infirmary.district.treatment.deep": "Soin profond à l’eau de mycélium",
    "infirmary.district.treatment.deep.description": "Une rare dose diluée sert à nettoyer les blessures graves et à soutenir la guérison en cas de maladie.",
    "infirmary.district.treatment.recovery": "Utiliser un lit de repos",
    "infirmary.district.treatment.recovery.description": "Se reposer trois heures sous surveillance, si un lit peut être libéré.",
    "infirmary.district.treatment.assessment.terms": "Gratuit · attente estimée {wait} min",
    "infirmary.district.treatment.terms": "{price} jeton(s)",
    "infirmary.district.treatment.choose": "Choisir ce soin",
    "infirmary.district.result.assessment.clear": "Le soignant écoute vos poumons, regarde vos yeux, puis hausse les épaules : rien qui ne puisse attendre.",
    "infirmary.district.result.assessment.ill": "Le soignant reconnaît tout de suite les signes. « Vous êtes malade. Le repos peut suffire, mais avec des soins, ça passera plus vite. »",
    "infirmary.district.result.assessment.injured": "Le soignant compte {count} blessures actives, pour une gravité totale de {severity}. « Vous passerez en priorité », dit-il. Il ne promet rien d’autre.",
    "infirmary.district.result.treatment.dressing": "Les plaies sont nettoyées et enveloppées. Le soin réduit leur gravité de {healed}. Vous payez {price} jeton(s).",
    "infirmary.district.result.treatment.deep": "L’eau de mycélium diluée brûle froidement dans la plaie avant que la douleur recule. Le soin réduit la gravité de {healed}. Vous payez {price} jeton(s).",
    "infirmary.district.result.treatment.deep.illness": "Le soin à l’eau de mycélium vous soulage, mais la maladie n’est pas encore passée. Vous payez {price} jeton(s).",
    "infirmary.district.result.treatment.deep.illnessRecovered": "Le soin est terminé. Les symptômes de la maladie ont disparu. Vous payez {price} jeton(s).",
    "infirmary.district.result.treatment.deep.noWound": "Le soignant termine le traitement. Votre état général s’améliore. Vous payez {price} jeton(s).",
    "infirmary.district.result.treatment.recovery": "Vous restez trois heures sur un lit étroit, entre une toux qui ne s’arrête pas et un homme qui parle en dormant. Ça ne guérit pas tout, mais votre corps en profite. Vous payez {price} jeton(s).",
    "infirmary.district.jobs.title": "Travaux temporaires",
    "infirmary.district.jobs.intro": "Il y a toujours ici des tâches trop sales, trop lourdes ou trop bêtes pour qu’on y use le personnel formé.",
    "infirmary.district.jobs.already": "Vous avez déjà pris une tâche ici aujourd’hui.",
    "infirmary.district.job.terms": "{minutes} min · {pay} jeton(s)",
    "infirmary.district.job.accept": "Accepter le travail",
    "infirmary.district.job.boilBandages.name": "Faire bouillir les bandages usagés",
    "infirmary.district.job.boilBandages.description": "Trier, rincer et faire bouillir le linge encore assez solide pour resservir.",
    "infirmary.district.job.carryWater.name": "Transporter l’eau propre",
    "infirmary.district.job.carryWater.description": "Rapporter des bassines couvertes depuis la citerne propre, sans en renverser ni en salir une goutte.",
    "infirmary.district.job.cleanTools.name": "Nettoyer les instruments",
    "infirmary.district.job.cleanTools.description": "Racler, laver et chauffer les couteaux, aiguilles et pinces utilisés derrière les rideaux.",
    "infirmary.district.job.movePatient.name": "Déplacer un patient",
    "infirmary.district.job.movePatient.description": "Soulever un blessé depuis une charrette jusqu’à un lit sans rouvrir ses plaies.",
    "infirmary.district.job.emptyBasins.name": "Vider les bassines",
    "infirmary.district.job.emptyBasins.description": "Sortir le sang, les vomissures et l’eau sale de la salle de soins.",
    "infirmary.district.job.sortRemedies.name": "Trier les remèdes",
    "infirmary.district.job.sortRemedies.description": "Séparer les poudres et liquides utiles des stocks avariés, mal étiquetés ou dangereux.",
    "infirmary.district.result.job.exceptional": "Un soignant repasse derrière vous, ne trouve rien à reprendre et le dit tout haut. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.success~2": "Vous lavez des draps qui ne seront plus jamais blancs. Ils seront propres, c'est déjà ça. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.success": "Le travail est fait, et bien fait. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.partial~2": "Un patient vous demande de l'eau toutes les cinq minutes. Vous lui en apportez à chaque fois, et le reste du travail prend du retard. Vous ne terminez que l'essentiel. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.partial": "Vous ne terminez que l’essentiel. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.failure": "Vos erreurs obligent quelqu’un à reprendre une partie du travail. Vous recevez {pay} jeton(s).",
    "infirmary.district.result.job.disaster": "Ça tourne au désastre, sous les yeux de toute la salle. Vous recevez {pay} jeton(s).",
    "infirmary.district.care.grade.0": "Nettoyeur de salle",
    "infirmary.district.care.grade.0.description": "Nettoyer sols, lits et bassines avant que quelqu’un vous juge digne d’approcher un patient.",
    "infirmary.district.care.grade.1": "Aide-soignant",
    "infirmary.district.care.grade.1.description": "Porter les patients, les maintenir quand il le faut et courir d’un lit à l’autre.",
    "infirmary.district.care.grade.2": "Assistant de soins",
    "infirmary.district.care.grade.2.description": "Bander les plaies et prêter la main aux soignants pour les soins courants.",
    "infirmary.district.care.grade.3": "Infirmier",
    "infirmary.district.care.grade.3.description": "Organiser les soins, le triage et les cas difficiles sous l’autorité d’un médecin.",
    "infirmary.district.care.grade.4": "Responsable de salle",
    "infirmary.district.care.grade.4.description": "Contrôler les lits, le personnel et les priorités de tout le service.",
    "infirmary.district.pharmacy.grade.0": "Laveur de flacons",
    "infirmary.district.pharmacy.grade.0.description": "Laver les flacons et outils jusqu’à ce qu’il ne reste aucune trace de leur contenu précédent.",
    "infirmary.district.pharmacy.grade.1": "Trieur de remèdes",
    "infirmary.district.pharmacy.grade.1.description": "Trier poudres, plantes séchées et médicaments récupérés.",
    "infirmary.district.pharmacy.grade.2": "Assistant de pharmacie",
    "infirmary.district.pharmacy.grade.2.description": "Préparer les remèdes dilués et entretenir les réserves verrouillées.",
    "infirmary.district.pharmacy.grade.3": "Préparateur",
    "infirmary.district.pharmacy.grade.3.description": "Doser et distribuer les traitements, et juger quelles demandes sont honnêtes.",
    "infirmary.district.pharmacy.grade.4": "Pharmacien de l’infirmerie",
    "infirmary.district.pharmacy.grade.4.description": "Contrôler les médicaments, l’eau de mycélium et le personnel de pharmacie.",
    "infirmary.district.application.care.title": "Postuler dans l’équipe de soins",
    "infirmary.district.application.pharmacy.title": "Postuler à la pharmacie",
    "infirmary.district.application.terms": "Salaire de départ : {pay} jetons pour un service de {hours} heures.",
    "infirmary.district.application.accept": "Déposer la candidature",
    "infirmary.district.application.cancel": "Annuler",
    "infirmary.district.skill.current": "{skill} : {value}",
    "infirmary.district.result.application.accepted": "Vous êtes [[player|accepté|acceptée|accepté·e]] au grade de {grade}. Le responsable vous prévient d’entrée : ici, vos erreurs, ce sont les patients qui les paient.",
    "infirmary.district.result.application.rejected": "Le responsable refuse votre candidature. « Qu’on manque de bras, ça ne veut pas dire qu’on prend les premiers venus. »",
    "infirmary.district.result.shift.exceptional~2": "Vous remarquez la fièvre d'un enfant avant qu'elle ne grimpe, et on l'isole à temps. Sa mère ne sait pas que c'est vous. C'est sans doute mieux ainsi. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.exceptional": "Vous gardez le fil même lorsque les demandes se chevauchent. Les gestes s'enchaînent proprement ; pour une fois, la relève n'a pas à rattraper votre travail. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.success~2": "Une vieille femme vous serre le poignet pendant que vous changez son pansement et vous appelle par le prénom de sa fille. Vous ne la détrompez pas. Le reste du service se passe sans heurt. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.success~3": "{colleague} vous apprend à sourire aux mourants sans leur mentir. « Tu dis pas que ça va aller. Tu dis que t'es là. C'est tout ce qu'on a. » Vous laissez un poste en ordre à la relève. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.success": "Vous faites votre part du travail sans ajouter de difficulté aux autres. Quand la relève arrive, vous pouvez lui laisser un poste en ordre. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.partial~2": "Vous vous trompez de lit pour une compresse. Le patient ne dit rien, il a l'habitude. La soignante, elle, a vu. Il reste des choses à reprendre avant de pouvoir souffler. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.partial~3": "Un homme meurt pendant votre service. Personne n'aurait pu le sauver, vous le savez. Le reste de la journée, vos gestes sont plus lents, et quelqu'un doit les rattraper. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.partial": "L'essentiel est fait. Il reste des petites choses à reprendre, assez pour retarder le moment où vous pourrez souffler. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.failure~2": "Vous mélangez deux flacons. Le soignant en chef s'en aperçoit avant qu'il ne soit trop tard, et vous fait répéter le nom des deux produits devant toute la salle. Vos mains tremblent encore en sortant. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.failure": "Vous avez à peine corrigé une erreur qu'on vous rappelle pour la suivante. Le service devient une succession d'excuses et de reprises. Vous recevez {pay} jetons.",
    "infirmary.district.result.shift.disaster": "On crie votre nom d'un bout à l'autre de la salle. Du matériel est gâché et votre travail doit être repris dans l'urgence. Vous recevez {pay} jetons, sans que cela ressemble à une reconnaissance.",
    "infirmary.district.result.promotion": "Vous êtes [[player|promu|promue|nommé]] au grade de {grade}.",
    "infirmary.district.result.resigned": "Vous quittez le personnel de l’infirmerie. Personne ne demande qui vous remplacera.",
    "infirmary.district.work.staffBenefits": "Soins du personnel",
    "infirmary.district.work.staffBenefitsValue": "Pansement à tarif réduit, soin profond à moitié de l’ancien tarif employé (normalement 3 jetons), lit de repos à 1 jeton et sauvetage à -30 %.",
    "infirmary.district.work.localDiscountLocked": "La remise commerciale du quartier commence après encore {shifts} service(s). Les tarifs médicaux du personnel s’appliquent déjà.",
    "infirmary.district.work.promotionGift": "Cadeau de promotion",
    "infirmary.district.work.promotionGiftValue": "Un flacon d’eau de mycélium à chaque nouveau grade des soins après le recrutement.",
    "infirmary.district.result.promotion.gift": "Vous êtes promu au grade de {grade}. L’infirmerie vous offre un flacon d’eau de mycélium.",
    "infirmary.district.result.promotion.giftQueued": "Vous êtes promu au grade de {grade}. Un flacon d’eau de mycélium vous attend à l’infirmerie : votre sac est plein.",
    "infirmary.district.work.position": "Poste actuel",
    "infirmary.district.work.grade": "Grade",
    "infirmary.district.work.shifts": "Services accomplis",
    "infirmary.district.work.standing": "Position professionnelle",
    "infirmary.district.work.pay": "Salaire",
    "infirmary.district.work.payValue": "{pay} jetons par service",
    "infirmary.district.work.payValueCare": "{pay} jetons, {ration} ration(s) et {water} gourde(s) d'eau par service",
    "infirmary.district.result.shift.withSupplies": "{result} Vous recevez également {ration} ration(s) et {water} gourde(s) d'eau.",
    "infirmary.district.work.promotionOffer": "L’infirmerie vous propose une promotion au grade de {grade}.",
    "infirmary.district.resign.title": "Quitter l’infirmerie",
    "infirmary.district.resign.warning": "Vous êtes sur le point de quitter votre poste de {grade}. Le personnel se souviendra du moment choisi.",
    "infirmary.district.resign.confirm": "Démissionner",
    "infirmary.district.resign.cancel": "Rester",
    "infirmary.district.incident.title": "Urgence dans le service",
    "infirmary.district.incident.leave": "S’éloigner pour l’instant",
    "infirmary.district.incident.ignore": "Détourner les yeux et laisser le personnel se débrouiller",
    "infirmary.district.incident.exploit": "Profiter de la confusion pour voler du matériel médical",
    "infirmary.district.result.incident.exploit.success": "Pendant que tous les regards sont ailleurs, vous prenez {item}. Derrière vous, quelqu’un crie qu’il faut une main de plus. Personne ne vient.",
    "infirmary.district.result.incident.exploit.failure": "Votre main est encore dans les réserves quand quelqu’un vous voit. Derrière, le blessé gémit plus fort. Le personnel a maintenant deux raisons de retenir votre visage.",
    "infirmary.district.result.incident.unattended.feverCluster": "La fièvre se propage avant que le personnel puisse isoler tout le monde. D’autres lits se remplissent et une partie des réserves est consommée dans la précipitation.",
    "infirmary.district.result.incident.unattended.acidBurn": "On s’occupe de la brûlure acide trop tard. Le patient s’en sort, mais il faut vider des réserves rares pour réparer ce qu’on aurait pu limiter à temps.",
    "infirmary.district.result.incident.unattended.missingDose": "La dose disparue n’est jamais retrouvée. L’étagère verrouillée est recomptée et l’infirmerie dispose d’une réserve de moins.",
    "infirmary.district.result.incident.unattended.expeditionRush": "Le retour de la patrouille submerge le service. Des patients restent couchés dans les passages, et les réserves fondent plus vite qu’on n’inscrit les noms.",
    "infirmary.district.result.incident.unattended.dirtyBandages": "Les bandages suspects sont utilisés trop longtemps. Plusieurs plaies empirent et le peu de linge propre restant est épuisé.",
    "infirmary.district.result.incident.unattended.collapsedPatient": "Le patient effondré finit par être emporté, mais pas avant que son état empire et qu’un autre lit soit occupé.",
    "infirmary.district.result.incident.success": "Grâce à vous, ça ne déborde pas. Un aide vous fait un signe de tête en passant : on se souviendra de votre coup de main.",
    "infirmary.district.result.incident.failure": "Vous vous en mêlez, et ça tourne mal. Quelqu’un doit réparer derrière vous, en plus de tout le reste.",
    "infirmary.district.result.incident.scapegoated": "Ça tourne mal. Avant que quiconque ait compris ce qui s’est passé, plusieurs voix tombent d’accord : c’est [[player|le nouveau|la nouvelle]] qui a tout fait rater.",
    "infirmary.district.incident.feverCluster.description": "Trois patients développent la même fièvre en moins d’une heure. Les lits d’isolement sont déjà pleins.",
    "infirmary.district.incident.feverCluster.isolate": "Créer une nouvelle rangée d’isolement",
    "infirmary.district.incident.feverCluster.reassure": "Calmer le service avant la panique",
    "infirmary.district.incident.acidBurn.description": "Un découpeur des installations du mycélium arrive avec de l’acide qui ronge encore ses vêtements et sa peau.",
    "infirmary.district.incident.acidBurn.wash": "Laver et neutraliser la plaie",
    "infirmary.district.incident.acidBurn.restrain": "Maintenir le patient immobile",
    "infirmary.district.incident.missingDose.description": "Une dose mesurée d’eau de mycélium manque sur l’étagère verrouillée. Le pharmacien cherche déjà quelqu’un à accuser.",
    "infirmary.district.incident.missingDose.trace": "Suivre le flacon et ses marques",
    "infirmary.district.incident.missingDose.report": "Signaler tout de suite le manque",
    "infirmary.district.incident.expeditionRush.description": "Une patrouille revient avec plus de blessés qu’il n’y a de lits. Les cas les moins urgents bloquent l’entrée.",
    "infirmary.district.incident.expeditionRush.triage": "Aider au triage des blessés",
    "infirmary.district.incident.expeditionRush.carry": "Porter les patients et dégager l’entrée",
    "infirmary.district.incident.dirtyBandages.description": "Tout un panier de bandages sent mauvais après l’ébullition. Le jeter laisserait le service presque sans linge.",
    "infirmary.district.incident.dirtyBandages.salvage": "Sauver ce qui peut être stérilisé",
    "infirmary.district.incident.dirtyBandages.discard": "Convaincre le personnel de jeter le lot",
    "infirmary.district.incident.collapsedPatient.description": "Un patient glisse du banc et ne répond plus pendant que chacun discute pour savoir qui l’a vu en premier.",
    "infirmary.district.incident.collapsedPatient.stabilize": "Stabiliser le patient",
    "infirmary.district.incident.collapsedPatient.callHelp": "Appeler et organiser de l’aide"
});


/* v0.1.23 recruitment identity additions. */
Object.assign(setup.translations.fr, {
    "infirmary.district.action.recruitmentOffer": "Répondre à la proposition de travail",
    "infirmary.district.recruitment.title": "Une proposition de travail",
    "infirmary.district.recruitment.someone": "un membre du personnel",
    "infirmary.district.recruitment.care": "{name} vous arrête avant que vous ne quittiez la salle. « Vous revenez aider sans qu’on ait besoin de vous pousser. On manque de bras aux soins. Si vous voulez quelque chose de régulier, on peut vous essayer. »",
    "infirmary.district.recruitment.pharmacy": "{name} vous rejoint près des étagères. « Vous travaillez proprement, et vous ne confondez pas tout ce qui tient dans un flacon. C’est plus rare qu’on croit. On manque de bras à la pharmacie. Ça vous dirait de rester ? »",
    "infirmary.district.recruitment.position": "Le poste commencerait au grade : {grade}.",
    "infirmary.district.recruitment.accept": "Accepter le poste",
    "infirmary.district.recruitment.refuse": "Refuser poliment",
    "infirmary.district.result.recruitment.accepted": "Vous acceptez. On inscrit votre nom sur la relève : vous commencez comme {grade}.",
    "infirmary.district.result.recruitment.declined": "Vous déclinez la proposition. Le personnel retourne au travail sans insister."
});
