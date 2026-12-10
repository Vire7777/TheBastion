"use strict";

/* Housing Copy — FR: housing choices — acceptable. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

setup.Housing.copy.fr.choicePassages = setup.Housing.copy.fr.choicePassages || {};
setup.Housing.copy.fr.choicePassages.acceptable = [
  [
    "Le médecin pousse le dossier de côté et se frotte les doigts pour en chasser la poussière de charbon.",
    "Ça suffira. Personne ici ne vous demandera d'aimer le Bastion. Commencez par lui être utile. Trouvez un travail, arrivez à l'heure, ne laissez pas les autres porter votre part. Les gens remarquent ce genre de choses, même quand ils font semblant du contraire.",
    "Pour dormir, j'ai deux solutions. Elles sont toutes les deux dans les Bas Quartiers. Ne vous fiez pas au mot solution.",
    "La première, c'est une pièce avec {name}. Le toit tient, le poêle tire à peu près droit et quelqu'un a bourré les plus grosses fentes avec du tissu et du mycélium sec.",
    "{roommateOpinion}",
    "Sinon, vous pouvez avoir une pièce à vous. Une vitre fendue, du salpêtre sur le mur et une porte qu'il faut soulever avant de tourner le verrou. Personne ne viendra la réparer pour vous.",
    "Vous prenez laquelle ?"
  ],
  [
    "Un malade tousse derrière le rideau. Le médecin attend que la quinte passe avant de reprendre.",
    "Je pourrais vous poser encore vingt questions. Ça ne changerait rien. Demain matin, vous serez toujours la nouvelle tête, et les gens vous regarderont toujours comme si vous aviez quelque chose à voler. Le travail aide. Pas tout de suite, mais il aide.",
    "Il reste deux places qu'on peut encore appeler des logements sans trop mentir.",
    "L'une est chez {name}. C'est étroit, mais la pièce a déjà été rafistolée, et quand le Bourdon passe sous les murs, vous serez deux à l'entendre.",
    "{roommateOpinion}",
    "L'autre est vide. Vous aurez la paix, si l'humidité, les tuyaux et les voisins vous l'accordent. La fenêtre ferme mal et la porte encore moins.",
    "À vous de choisir."
  ],
  [
    "Le médecin rabat un coin du formulaire qui refuse de rester plat.",
    "Une chose : cherchez du travail avant que vos jetons fondent. Ici, quelqu'un qui donne un coup de main finit parfois par obtenir un prénom à la place de [[player|'le nouveau'|'la nouvelle'|'la nouvelle tête']]. Ça prend du temps. Parfois beaucoup.",
    "Côté logement, il ne reste rien de propre. Juste ce que personne n'a voulu.",
    "Vous pouvez partager avec {name}. Le sol est presque sec, le mobilier a survécu à plusieurs propriétaires et la pièce a été réparée là où ça comptait vraiment.",
    "{roommateOpinion}",
    "Ou prendre une pièce pour vous. Plus de liberté, d'accord. Plus de courants d'air aussi : une fenêtre fendue, un mur mouillé et un verrou qui se coince dès que le bois gonfle.",
    "Qu'est-ce qui vous convient le moins mal ?"
  ],
  [
    "Le médecin jette un regard vers la file d'attente, puis revient à vous.",
    "Je vais vous donner le même conseil qu'aux autres : rendez-vous utile avant qu'on décide à votre place que vous ne l'êtes pas. Ateliers, cuisines, entrepôts, peu importe. Ici, on pardonne plus facilement une sale tête qu'une bouche qui ne rapporte rien.",
    "Pour la nuit, deux options.",
    "Chez {name}, vous partagerez une pièce déjà vécue : des couvertures, un coin pour les affaires, quelques réparations qui évitent au vent d'entrer partout.",
    "{roommateOpinion}",
    "Une pièce à vous, c'est plus d'espace pour respirer et plus de choses à réparer : plâtre humide, carreau fendu, porte de travers. Tout ça devient votre problème dès que je vous donne la clé.",
    "Avec quelqu'un, ou sans ?"
  ],
  [
    "Le charbon grince une dernière fois sur le papier.",
    "Je ne sais pas ce que vous valez. Personne ne le sait encore. C'est presque une chance. Faites quelque chose d'utile avant que les rumeurs décident pour vous. Les premières semaines collent longtemps à la peau.",
    "Le Bastion n'a pas de chambre d'ami. J'ai seulement deux cases libres dans le registre.",
    "La première, c'est une pièce partagée avec {name}. Elle sent le linge humide et la soupe, mais elle garde la chaleur, et le plus gros a déjà été réparé.",
    "{roommateOpinion}",
    "La seconde n'a pas d'occupant. Elle a une fenêtre fendue, un mur qui boit l'eau et une porte qu'on ferme avec l'épaule. En échange, personne ne fouillera vos affaires pendant votre sommeil. En théorie.",
    "Vous voulez quoi ?"
  ],
  [
    "Le médecin pose le formulaire sur la pile des autres.",
    "Vous êtes dedans. Ça ne veut pas dire que vous êtes des leurs. Ça, vous devrez le gagner morceau par morceau. Travaillez. Tenez vos promesses. Et quand quelqu'un vous cherche parce que vous êtes [[player|le dernier arrivé|la dernière arrivée|la dernière personne arrivée]], choisissez bien vos témoins.",
    "Maintenant, le toit.",
    "Une place est libre avec {name}. Ce n'est pas grand, mais quelqu'un a bouché les trous et remis le poêle en état. À deux, on supporte aussi mieux certaines nuits.",
    "{roommateOpinion}",
    "L'autre place est une pièce vide. Vide veut surtout dire que personne n'a encore voulu s'en occuper : vitre cassée, humidité, serrure capricieuse. Elle serait à vous.",
    "Laquelle ?"
  ],
  [
    "Le médecin souffle sur la poussière noire laissée par le charbon.",
    "Un conseil gratuit, profitez-en : ne racontez pas trop votre vie. Travaillez d'abord. Ici, les gens ont entendu assez d'histoires pour trois générations et ils croient surtout ce qu'ils voient de leurs propres yeux.",
    "Pour vous loger, on gratte les fonds de tiroir.",
    "Il y a une chambre avec {name}. Elle est pauvre, mais habitée : les fuites les plus urgentes ont été colmatées, il y a de quoi s'asseoir et les murs ne s'effritent plus sur le lit.",
    "{roommateOpinion}",
    "Ou une chambre rien qu'à vous. Vous y trouverez exactement ce que personne n'a réparé : une vitre fendue, de l'humidité et une porte qu'il faut soulever pour la fermer.",
    "Vous préférez de la compagnie ou des travaux ?"
  ],
  [
    "Quelqu'un appelle le médecin depuis la pièce voisine. Il répond « une minute » sans quitter votre dossier des yeux.",
    "Je dois retourner travailler. Vous aussi, bientôt. C'est le meilleur moyen de ne pas rester éternellement [[player|celui|celle|la personne]] qu'on montre du menton quand quelque chose disparaît.",
    "Deux endroits sont encore libres cette semaine.",
    "Le premier est partagé avec {name}. Rien de luxueux : un matelas, des réparations grossières, un coin sec quand la pluie tombe du bon côté.",
    "{roommateOpinion}",
    "Le second, vous l'aurez pour vous. La fenêtre est fendue et le mur du fond humide. Le verrou marche, une fois qu'on a compris le coup de main. Et vous ne devrez rien à un colocataire.",
    "Choisissez, j'ai du monde derrière vous."
  ]
];
