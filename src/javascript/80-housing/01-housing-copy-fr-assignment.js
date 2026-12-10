"use strict";

/* Housing Copy — FR: assignment conclusions and district descriptions. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

Object.assign(setup.Housing.copy.fr, {
        completion: {
            shared: [
                "Le médecin trace une ligne à côté de votre nom et inscrit une adresse des quartiers bas.",
                "Logement partagé, donc. Partager une porte ne fait pas de vous des amis, ne comptez pas là-dessus. Mais le toit tient à peu près, et {name} a déjà réparé le plus urgent.",
                "Le médecin déchire la bande de papier et vous la tend.",
                "Gardez ça jusqu’à ce que vous ayez trouvé l’endroit. Après, c’est votre problème."
            ],
            private: [
                "Le médecin trace une ligne à côté de votre nom et inscrit une adresse des quartiers bas.",
                "La pièce vide, donc. Personne pour ronfler à côté de vous. Pour l’humidité et les installations cassées, il faudra voir avec les murs.",
                "Le médecin déchire la bande de papier et vous la tend.",
                "Gardez ça jusqu’à ce que vous ayez trouvé l’endroit. Après, c’est votre problème."
            ],
            none: [
                "Le médecin laisse la ligne du logement vide et inscrit seulement une note à côté de votre enregistrement.",
                "C’est votre choix. Demandez dans les Bas Quartiers. Certains louent à la nuit, d’autres à la semaine, et certains préfèrent des services aux jetons. Ne confondez pas une chambre bon marché avec une chambre sûre.",
                "Le médecin plie le feuillet d’enregistrement et vous le tend sans y inscrire d’adresse.",
                "Vous voilà dans le registre. Pour ce soir, il s’arrête là. Le reste, c’est à vous de le trouver."
            ]
        },
        roommateOpinions: {
            positive: [
                "Je connais {name}. Pas du genre à laisser quelqu’un crever dans le couloir pour avoir raison sur un principe. Vous pourriez tomber beaucoup plus mal.",
                "{name} parle parfois trop, parfois pas assez. Mais quand il faut porter quelque chose ou tenir parole, pas besoin de demander deux fois.",
                "{name} répare avant que ça casse complètement. Regardez l’état de la pièce : c’est déjà une recommandation.",
                "{name} aide sans faire sonner une cloche pour que tout le quartier le sache. À votre place, je ne me plaindrais pas de ce tirage."
            ],
            professional: [
                "Je connais surtout {name} par le travail. À l’heure, efficace, jamais à plat. Et pas du genre à se chercher des excuses.",
                "{name} fait ce qui doit être fait et paie généralement ce qui est dû. Ici, ça vaut déjà une recommandation.",
                "Nous ne sommes pas proches, mais je peux compter sur {name}. Les réparations de la pièce, d’ailleurs, n’ont pas été bâclées.",
                "{name} prend ses responsabilités au sérieux. Pour la conversation, je ne garantis rien, mais le logement devrait tenir."
            ],
            neutral: [
                "Je connais peu {name}. Pas de plainte sérieuse, et ici, ça en dit plus long qu’on ne croit.",
                "{name} se mêle surtout de ses affaires. Je ne vous promets pas une compagnie agréable, juste une pièce habitée et à moitié réparée.",
                "J’ai soigné {name} une ou deux fois, pas plus. Pas un mot plus haut que l’autre, de ce que j’en ai vu.",
                "Sur {name}, je n’ai rien à vous raconter. Ici, l’absence d’histoire est souvent une bonne nouvelle."
            ],
            wary: [
                "{name} se méfie de tout le monde et ne s’explique pas beaucoup. Respectez l’espace déjà pris et vous éviterez peut-être les histoires.",
                "Je ferais attention avec {name}. Rien de dangereux, je crois, mais la confiance vient lentement et les rancunes durent.",
                "{name} garde ses secrets comme des réserves de nourriture. Ne fouillez pas si vous n’aimez ni les portes fermées ni les longs silences.",
                "Avec {name}, il faudra de la patience. Fixez les règles dès le premier soir, et rangez vos affaires."
            ],
            negative: [
                "{name} et moi, ça ne passe pas. Ça ne veut pas dire voleur. Ça veut dire : sachez où sont vos affaires avant d’éteindre la lampe.",
                "Je me suis assez disputé avec {name} pour ne rien vous recommander du tout. Mais le toit est plus solide que celui de la pièce vide.",
                "{name} a un sale caractère, trop d’orgueil et la langue qui coupe pour rien. Cela dit, les réparations les plus urgentes, on les doit à {name}.",
                "Je ne choisirais pas {name} comme compagnie. Mais en face, vous avez un mur qui s’effondre. Faites vos comptes."
            ]
        },

});
