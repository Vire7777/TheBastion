"use strict";

/* Housing Copy — FR: housing choices — wary. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

setup.Housing.copy.fr.choicePassages = setup.Housing.copy.fr.choicePassages || {};
setup.Housing.copy.fr.choicePassages.wary = [
  [
    "Le médecin garde le charbon entre deux doigts au lieu de le reposer.",
    "Je n'ai rien contre vous. Je n'ai rien pour vous non plus. Vous êtes [[player|arrivé|arrivée|ici depuis]] hier et, ici, ça suffit pour qu'on compte les cuillères après votre passage. Trouvez du travail. Donnez aux gens une raison de compter autre chose.",
    "Pour le logement, j'ai deux mauvaises options.",
    "Vous pouvez partager avec {name}. La pièce a été rafistolée et elle est encore habitable, ce qui est déjà beaucoup dans les Bas Quartiers.",
    "{roommateOpinion}",
    "Ou une pièce à vous, que personne ne réclamait : vitre fendue, mur humide, porte de travers. Si quelque chose casse, ce sera à vous de trouver comment le remettre debout.",
    "Alors ?"
  ],
  [
    "Le médecin relit une ligne, puis une autre, comme s'il cherchait ce qui manque entre les deux.",
    "Votre dossier est léger. Peut-être que votre passé l'est aussi. Peut-être pas. Je n'ai pas le temps de jouer au devin. Travaillez, payez ce que vous devez, évitez de donner aux gardes une raison de retenir votre visage.",
    "Il reste deux places.",
    "La première est avec {name}. Quelqu'un y vit déjà, donc les réparations les plus urgentes ont été faites. Ne prenez pas ça pour une invitation chaleureuse.",
    "{roommateOpinion}",
    "La seconde est vide. Elle ferme mal, prend l'eau par un mur et laisse passer l'air par la fenêtre. Au moins, vous saurez exactement qui a touché à vos affaires.",
    "Vous choisissez quoi ?"
  ],
  [
    "Le médecin tapote le bout du charbon contre la table.",
    "Je vous conseille de trouver une occupation avant de chercher des amis. Un collègue peut finir par vous défendre. Un ami, ici, commence souvent par vous demander quelque chose. Et pour l'instant personne ne vous doit le bénéfice du doute.",
    "Quant au lit, il ne reste pas grand-chose.",
    "Une pièce avec {name}. Elle est petite, déjà occupée, mais on y a bouché les trous et remis quelques planches droites.",
    "{roommateOpinion}",
    "Ou une pièce à vous, plus froide et plus humide. Le verrou se bloque, la vitre est fendue. Vous aurez votre intimité, et personne à accuser quand le seau sous la fuite déborde.",
    "Laquelle ?"
  ],
  [
    "Une goutte tombe quelque part dans la pièce. Puis une autre.",
    "Le Bastion vous laisse entrer. Ne confondez pas ça avec de la confiance. Les gens d'ici ont enterré trop de proches pour distribuer cette monnaie aux inconnus. Travaillez. Restez assez longtemps. On verra ensuite.",
    "Deux logements peuvent encore vous prendre.",
    "Chez {name}, vous partagerez peu d'espace, mais la pièce est entretenue. Quelqu'un y a déjà appris où poser les bassines quand il pleut.",
    "{roommateOpinion}",
    "Sinon, une pièce qu'on dit individuelle parce que personne d'autre n'en veut. Fenêtre fendue, mur humide, porte qu'on soulève pour fermer.",
    "Faites votre choix."
  ],
  [
    "Le médecin barre une case et en coche une autre.",
    "Demain, si une caisse manque, quelqu'un pensera à vous. La semaine prochaine aussi, probablement. Vous pouvez vous plaindre de l'injustice ou faire en sorte que deux ou trois personnes sachent où vous étiez. Le travail sert aussi à ça.",
    "Pour dormir, voilà ce que j'ai.",
    "Une place avec {name}. La chambre est pauvre mais tenue. Il faudra partager l'air, le bruit, et sans doute quelques habitudes que personne n'a pensé à vous signaler.",
    "{roommateOpinion}",
    "Sinon, une pièce à vous. Le bois de la porte a gonflé, la vitre est cassée dans un angle et le mur du fond ne sèche jamais tout à fait.",
    "Vous prenez quel risque ?"
  ],
  [
    "Le médecin referme à moitié votre dossier, sans encore le ranger.",
    "Je ne vous demande pas d'être exemplaire. Ça rend les gens nerveux. Soyez utile et prévisible. Dans un endroit comme celui-ci, c'est déjà une réputation.",
    "Il me reste deux clés.",
    "L'une ouvre chez {name}. La pièce a été réparée juste assez pour ne pas être une punition permanente.",
    "{roommateOpinion}",
    "L'autre ouvre sur une pièce vide. Vous serez tranquille avec le froid, l'humidité et une serrure qui a ses humeurs. Tout ce qui s'y améliore viendra de vos mains ou de vos jetons.",
    "Laquelle je note ?"
  ],
  [
    "Le médecin vous regarde un peu plus longtemps qu'il ne regarde le papier.",
    "Vous apprendrez vite une règle : les anciens ont des témoins. Les nouveaux ont des explications. Les explications pèsent moins lourd. Faites-vous des collègues avant d'avoir besoin d'eux.",
    "Votre adresse peut être l'une de ces deux-là.",
    "Une chambre partagée avec {name}. Elle est étroite, mais le poêle fonctionne et le plafond ne s'ouvre plus au-dessus du lit.",
    "{roommateOpinion}",
    "Ou une chambre à vous, avec une vitre fendue, une bande noire d'humidité et une porte qui coince. Personne ne vous y attendra le soir.",
    "Choisissez."
  ],
  [
    "Le charbon s'arrête au-dessus du registre.",
    "Une dernière chose : ne supposez jamais que quelqu'un vous croira simplement parce que vous dites vrai. Pas encore. Trouvez du travail, apprenez des noms, faites-vous voir au bon moment. C'est moins noble qu'une réputation. C'est plus utile.",
    "Il reste deux endroits où dormir.",
    "Chez {name}, vous aurez de la compagnie et quelques réparations déjà faites. Confortable, non. Mais on y vit, et ça se voit.",
    "{roommateOpinion}",
    "L'autre pièce, vous l'auriez pour vous : plus calme, en plus mauvais état. Humidité, vitre fendue, verrou récalcitrant. Elle reste à vous tant que vous arrivez à la garder.",
    "Votre choix ?"
  ]
];
