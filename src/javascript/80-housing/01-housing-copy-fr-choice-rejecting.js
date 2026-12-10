"use strict";

/* Housing Copy — FR: housing choices — rejecting. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

setup.Housing.copy.fr.choicePassages = setup.Housing.copy.fr.choicePassages || {};
setup.Housing.copy.fr.choicePassages.rejecting = [
  [
    "Le médecin laisse tomber le charbon comme s'il venait de salir ses doigts.",
    "On m'a demandé de vous trouver un lit, pas de vous souhaiter la bienvenue. Vous êtes une bouche de plus. Des mains en plus, ça reste à prouver. Trouvez du travail, et vite. Au moins, les gens sauront pourquoi ils vous nourrissent.",
    "Il reste deux trous dans les Bas Quartiers. Le registre dit logements.",
    "Le premier est avec {name}. La pièce tient encore debout parce que quelqu'un s'en est occupé avant vous.",
    "{roommateOpinion}",
    "Le second est vide : vitre fendue, mur humide, porte tordue. Personne n'y tenait. Vous devriez vous y sentir chez vous.",
    "Lequel ?"
  ],
  [
    "Le médecin pousse votre dossier vers le bord de la table.",
    "Je ne veux pas votre histoire. Tous les nouveaux en ont une, et elles finissent toujours par expliquer pourquoi quelqu'un d'autre devrait partager sa soupe. Travaillez. Si vous êtes vraiment aussi utile que vous le pensez, ça se verra.",
    "Pour la nuit, deux choix. Aucun ne mérite de discussion.",
    "Vous pouvez vous entasser avec {name}. La chambre est pauvre, mais réparée assez correctement pour que la pluie reste surtout dehors.",
    "{roommateOpinion}",
    "Ou une pièce à vous. Elle est humide, froide, la fenêtre est fendue et la porte ferme quand elle en a envie. Au moins, vous n'empoisonnerez le sommeil de personne.",
    "Décidez-vous."
  ],
  [
    "Le médecin regarde par-dessus votre épaule la file qui attend, et prend son temps pour que vous le remarquiez.",
    "Vous avez franchi la Porte. Félicitations. Ça ne vous donne ni amis, ni crédit, ni confiance. Si vous voulez quelque chose de tout ça, allez travailler et cessez d'occuper ma chaise.",
    "Il me reste deux places dans le registre.",
    "Une avec {name}. C'est petit, mais quelqu'un s'est déjà donné la peine de la rendre vivable.",
    "{roommateOpinion}",
    "L'autre, vous l'aurez pour vous. Une fissure dans la vitre, de l'eau dans le mur, un verrou qu'il faut forcer vers le haut. Vous pourrez vous plaindre directement aux moisissures.",
    "Laquelle ?"
  ],
  [
    "Le médecin fait une croix noire dans la marge.",
    "Je vais vous épargner le discours sur l'intégration. Les gens d'ici ne vous veulent pas. Pas encore, peut-être jamais. Rendez-vous au moins assez utile pour qu'ils préfèrent vous garder de ce côté-ci de la Porte.",
    "On m'oblige à vous donner une adresse.",
    "Il y a une place chez {name}. La pièce est rafistolée et déjà occupée. Essayez de ne pas gâcher ce qui fonctionne.",
    "{roommateOpinion}",
    "Sinon, une pièce pour vous, qui prend l'eau et ferme mal. Personne n'a réclamé la clé depuis un moment. Je suppose que ça vous laisse une chance.",
    "Choisissez."
  ],
  [
    "Le médecin referme votre dossier d'un coup sec.",
    "Écoutez bien : quand quelque chose disparaîtra, on regardera d'abord le nouveau. Quand quelqu'un mentira, on croira celui dont on connaît déjà le père, la sœur et le voisin. Vous trouvez ça injuste ? Très bien. Trouvez du travail et survivez assez longtemps pour que votre nom pèse quelque chose.",
    "En attendant, il vous faut un trou où dormir.",
    "Le premier est partagé avec {name}. Le plafond tient, le poêle marche et le plus urgent a déjà été réparé.",
    "{roommateOpinion}",
    "Le second est vide. Fenêtre fendue, mur humide, porte qui coince. Vous n'aurez que vos affaires et vos problèmes pour compagnie.",
    "Lequel ?"
  ],
  [
    "Le médecin gratte une tache sèche sur la table avec l'ongle.",
    "Le Conseil aime compter les survivants. Moi, je compte les bandages et les rations. Pour l'instant, vous êtes une dépense. À vous de changer la colonne.",
    "Il me reste deux logements.",
    "Une chambre avec {name}. Elle est minable, mais entretenue. Quelqu'un y a déjà dépensé du temps et des jetons.",
    "{roommateOpinion}",
    "Ou une chambre pour vous, tellement négligée que même les voleurs se tromperont sans doute de porte. Humidité, vitre cassée, serrure capricieuse : tout est inclus.",
    "Vous prenez quoi ?"
  ],
  [
    "Le médecin ne prend même pas la peine de relire le formulaire.",
    "Vous voulez savoir comment vous faire accepter ? Ne me faites pas rire. Commencez par ne pas être un problème. Travaillez. Payez. Ne volez pas. Et si quelqu'un vous accuse quand même, trouvez mieux qu'une belle histoire pour vous défendre.",
    "Pour dormir, c'est ça ou la rue.",
    "Une place avec {name}. La chambre est exiguë, mais elle ne tombe plus en morceaux au-dessus du lit.",
    "{roommateOpinion}",
    "Ou une pièce vide. Le mur suinte, la fenêtre est fendue et il faut soulever la porte pour la fermer. Ça correspond assez bien à l'idée que le Bastion se fait de l'hospitalité.",
    "Laquelle ?"
  ],
  [
    "Le médecin pointe le charbon vers vous comme une petite menace ridicule.",
    "Ne faites pas l'erreur de croire que l'admission vous protège. Si un ancien vous accuse et que vous n'avez personne pour dire le contraire, devinez qui gagnera. Travaillez. Faites-vous connaître. Ou apprenez à encaisser.",
    "Deux clés, pas trois.",
    "Celle-ci vous met avec {name}. Le logement a déjà été réparé par quelqu'un qui comptait y rester.",
    "{roommateOpinion}",
    "L'autre vous donne la solitude, plus une vitre fendue, de l'humidité et une porte récalcitrante. Tout ce qui s'y casse sera officiellement votre problème.",
    "Je note quoi ?"
  ]
];
