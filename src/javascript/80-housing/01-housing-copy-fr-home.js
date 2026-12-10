"use strict";

/* Housing Copy — FR: home and ambient text. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

Object.assign(setup.Housing.copy.fr, {
        home: {
            shared: [
                "Votre adresse mène à une pièce étroite accessible par un escalier réparé avec trois bois différents. Quelqu’un a bouché les pires ouvertures, renforcé le toit de plaques superposées et marqué au charbon une jointure humide où la Mort Blanche doit être vérifiée chaque matin.",
                "Deux couchages se font face entre des étagères taillées dans de vieilles caisses. Le poêle recrache son conduit dans une plaque rapiécée du mur. Les affaires de {name} occupent déjà une moitié de la pièce ; sur l’autre, on a poussé juste assez de choses pour faire votre place."
            ],
            private: [
                "L’adresse vous conduit à une pièce unique au bout d’un passage humide. Il faut soulever la porte pour que le verrou accepte de se fermer, exactement comme le médecin vous l’avait annoncé.",
                "Une fenêtre fendue laisse entrer un air chargé de cendre. Le mur du fond est noir d’humidité, plusieurs lames plient sous votre poids et le Bourdon arrive jusqu’ici en secousses irrégulières. Pour tout mobilier, un lit étroit et une caisse retournée. Mais personne d’autre n’a la clé."
            ]
        },
        ambientOpenings: [
            "Derrière le rideau, quelqu’un hurle lorsqu’on arrache un pansement collé à une brûlure acide. Le médecin attend la fin du cri avant de reprendre.",
            "Le Bourdon traverse les pieds de la table en un frisson bas. Le morceau de charbon roule d’une phalange puis s’immobilise.",
            "Un aide force le passage avec une bassine où tressaute encore un filament rouge, jaune et noir sectionné.",
            "Dehors, des porteurs réclament le passage tandis qu’un chariot de plaques de mycélium mouillées est tiré vers les presses.",
            "Le médecin s’interrompt lorsqu’une cloche sonne une fois sur le mur oriental. Aucun second coup ne suit.",
            "Une odeur médicinale et sucrée fuit d’un flacon bouché et se mélange au sang, à la toile humide et aux insectes bouillis.",
            "Derrière le rideau suivant, quelqu’un jure que les Crocheuses les ont poursuivis plus loin qu’elles n’auraient dû le pouvoir.",
            "Un bol de pâtée d’insectes intact refroidit près des dossiers. Une peau s’est déjà formée à la surface."
        ],
        ambientChoices: [
            "Le médecin vous rappelle que le quartier inférieur reçoit l’eau en dernier et les reproches en premier.",
            "Quel que soit le logement, grattez toute pousse blanche avant de dormir. Si elle est chaude, appelez un nettoyeur au lieu d’y toucher.",
            "Le Bourdon se propage mal dans les murs du bas. S’il change de ton, suivez les voisins qui se déplacent le plus vite.",
            "Ne laissez pas la nourriture découverte. Les insectes sont censés rester dans leurs cages, mais les cages ne sont pas toujours d’accord.",
            "Un toit partagé, c’est un témoin. Une pièce à vous, c’est aussi une porte que quelqu’un peut franchir sans que personne le voie.",
            "Une serrure, ça empêche un voisin honnête de changer d’avis. Contre quelqu’un qui a faim, ça ne vaut pas grand-chose.",
            "Si quelqu’un vous offre de l’eau de mycélium pour vous souhaiter la bienvenue, demandez pourquoi il ne la boit pas lui-même.",
            "Personne dans le quartier inférieur n’oublie une dette. Certains attendent seulement plus longtemps avant de la réclamer."
        ]
});
