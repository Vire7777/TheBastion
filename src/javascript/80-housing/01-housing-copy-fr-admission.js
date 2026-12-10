"use strict";

/* Housing Copy — FR: doctor admission scenes. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.fr = setup.Housing.copy.fr || {};

Object.assign(setup.Housing.copy.fr, {
    doctorOpenings: {
        "acceptable": [
            [
                "Derrière le rideau, le cabinet tient dans un renfoncement : une table rayée, deux chaises qui ne vont pas ensemble, une bassine d’instruments et une armoire qu’on maintient fermée avec un fil de cuivre.",
                "Le médecin tourne encore une page avant de lever les yeux. Des yeux rougis, cernés, mais qui ne vous en veulent pas.",
                "Asseyez-vous. Je vais faire vite, mais pas vous expédier.",
                "Normalement, je recouds des gens. Le Conseil a décidé que ça me qualifiait aussi pour leur trouver un toit. Personne ne m’a expliqué le lien.",
                "Il rapproche votre dossier et casse la pointe de son charbon avec l’ongle.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le rideau coupe à peine les toux de la salle d’attente. Une lampe fume au-dessus d’un bureau couvert de bandes, de fioles et de formulaires tachés.",
                "Le médecin lit votre nom, vous regarde, puis revient au papier.",
                "Prenez la chaise. Si quelqu’un hurle derrière nous, je devrai interrompre ça.",
                "Je n’ai rien contre vous. J’ai quelque chose contre l’idée qu’un médecin soit aussi devenu greffier, logeur et comptable.",
                "Une ligne neuve est tirée sous la précédente dans le registre.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une odeur de désinfectant, de cendre mouillée et de pâtée d’insectes froide s’est installée dans la petite pièce derrière la toile.",
                "Le médecin pousse un bol vide pour dégager assez de place à votre dossier.",
                "Asseyez-vous. Gardez vos affaires contre votre jambe, on manque déjà de place.",
                "Le Conseil veut une réponse dans chaque case. Moi, je voudrais surtout que personne ne meure dans la salle d’attente pendant qu’on remplit la vôtre.",
                "Il pose le charbon sur la première ligne encore blanche.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le cabinet n’a pas de vraie porte. Seulement ce rideau épais, un lit d’examen trop court et un bureau bancal coincé contre le mur.",
                "Le médecin termine de nouer une bande autour d’une paire de ciseaux avant de s’occuper de vous.",
                "Vous pouvez vous asseoir. Le banc dehors a déjà fait assez de dégâts à votre dos.",
                "On m’a confié les admissions parce que je vois déjà passer tout le monde. C’est la logique du Conseil : quand quelqu’un a trop de travail, on sait où déposer le reste.",
                "Il souffle sur une poussière de charbon tombée sur la feuille.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le Bourdon traverse les dalles au moment où vous entrez derrière le rideau. La tasse posée sur le bureau vibre à peine contre le bois.",
                "Le médecin attend que le grondement passe, puis relève la tête comme si c’était une ponctuation ordinaire.",
                "Asseyez-vous. On parle du logement avant qu’on vienne me chercher pour la prochaine urgence.",
                "Je soigne les plaies, et entre deux plaies je dois deviner où mettre les nouveaux. Vous voyez le niveau de planification de cet endroit.",
                "Il ouvre le registre à une page dont le bord a été réparé avec du fil.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Des instruments ternes trempent dans une bassine sous le bureau. Une goutte tombe du plafond à intervalles réguliers dans un seau déjà à moitié plein.",
                "Le médecin déplace le seau du bout du pied sans interrompre sa lecture.",
                "Prenez place. Vous avez eu une longue journée, moi aussi. Ça nous donne au moins un point commun.",
                "Ne vous faites pas d’idées : on vous cherche un lit, c’est tout, et le Bastion en manque déjà.",
                "Le charbon gratte le papier une première fois.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "La table est couverte de dossiers maintenus fermés par des bouts de ficelle. Entre eux, une compresse encore tachée sèche sur le coin d’un plateau.",
                "Le médecin vérifie votre numéro d’entrée, puis votre visage, comme pour s’assurer qu’on lui a envoyé la bonne personne.",
                "Asseyez-vous. Je ne vais pas vous demander de raconter toute votre vie.",
                "Ce qui m’intéresse, c’est de savoir combien de temps il faut vous loger et si vous risquez d’occuper un lit d’infirmerie avant même d’avoir trouvé du travail.",
                "Il pousse votre fiche jusqu’au centre du bureau.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le coin d’examen est si étroit que vous devez contourner la chaise pour vous asseoir. Une étagère de fioles rapiécée avec une planche de caisse penche au-dessus du bureau.",
                "Le médecin lève un doigt pour vous demander une seconde, finit une note, puis ferme le dossier précédent.",
                "À vous. Et oui, je sais : encore des questions.",
                "J’en ai moins que la Porte, et je me moque davantage des belles réponses. Ça devrait être supportable.",
                "Il prend un nouveau morceau de charbon, plus court que son petit doigt.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une fenêtre haute laisse entrer une lumière grise sur le lit d’examen. Dans la cour, quelqu’un crie qu’il manque encore de l’eau propre.",
                "Le médecin attend que le cri s’éloigne avant de poser vos papiers devant lui.",
                "Asseyez-vous. On va au moins vous éviter une nuit dehors.",
                "Après, ce sera à vous de faire en sorte que le Bastion ne regrette pas le lit qu’il vous donne. Mais ça, ce n’est pas une question médicale.",
                "Il trace une coche à côté de votre nom.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le rideau se referme mal et laisse une fente sur la salle d’attente. Vous apercevez deux personnes qui vous regardent avant de détourner les yeux.",
                "Le médecin s’en rend compte, tire la toile d’un coup sec et revient à votre dossier.",
                "Asseyez-vous. Ici au moins, vous avez droit à cinq minutes sans public.",
                "Je ne promets ni confort ni gentillesse. Seulement une adresse où poser vos affaires et une chance de ne pas dormir sous la pluie.",
                "Il cale le registre avec une petite fiole vide pour l’empêcher de se refermer.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ]
        ],
        "wary": [
            [
                "Le cabinet sent le métal humide et les baumes. Le médecin referme le rideau derrière vous, puis garde votre dossier debout entre ses mains au lieu de le poser.",
                "Son regard va de la fiche à votre visage, puis à vos mains.",
                "Asseyez-vous. Je vais poser les questions une fois. Répondez simplement.",
                "On a déjà assez de gens qui jurent ne poser aucun problème jusqu’au jour où quelqu’un doit nettoyer derrière eux.",
                "Il finit par poser le dossier sur la table.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une bassine d’eau devenue grise attend sous l’étagère. Le médecin la pousse du pied avant de vous montrer la chaise.",
                "Il ne sourit pas, mais ne vous chasse pas non plus.",
                "Prenez place. Vos réponses seront vérifiées ailleurs, alors évitez de me faire perdre du temps.",
                "Je dois vous trouver un toit. Ça ne veut pas dire que quelqu’un ici a décidé de vous faire confiance.",
                "Le charbon reste suspendu au-dessus de la première case.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le Bourdon vibre longtemps sous le sol. Le médecin attend, les doigts posés sur votre dossier, jusqu’à ce qu’on puisse de nouveau parler sans hausser la voix.",
                "Quand il vous regarde enfin, c’est avec l’attention d’un homme qui cherche une fièvre.",
                "Asseyez-vous. Et ne prenez pas mes questions pour une accusation. Pas encore.",
                "Chaque lit donné à un inconnu manque à quelqu’un d’autre. J’ai besoin de savoir si vous comptez vous accrocher ici ou repartir dès que vous pourrez.",
                "Il tourne le registre vers lui, pas vers vous.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Des dossiers gonflés d’humidité sont empilés jusque contre une boîte de sutures. Votre fiche rejoint le tas, tout en haut.",
                "Le médecin la rouvre aussitôt, comme s’il refusait de la laisser disparaître avant d’en avoir fini avec vous.",
                "La chaise. Pas besoin de me vendre votre histoire.",
                "Ce qui m’intéresse, c’est ce que vous allez coûter au Bastion et ce que vous comptez lui rendre en échange.",
                "Il rature une case déjà remplie par quelqu’un d’autre.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Derrière la toile, une petite lampe éclaire mal le bureau. La moitié du visage du médecin reste dans l’ombre.",
                "Il vous laisse debout quelques secondes de trop avant de désigner la chaise.",
                "Asseyez-vous. Je sais ce qu’on vous a dit à la Porte : ici, on se souvient longtemps des nouveaux.",
                "C’est vrai. Surtout quand ils mentent, empruntent ou disparaissent avec ce qui ne leur appartient pas.",
                "Il ouvre le registre à votre nom.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une odeur de sang séché se mêle au désinfectant. Sur le lit d’examen, la toile a été changée mais pas la tache qui a traversé jusqu’au matelas.",
                "Le médecin voit où vous regardez.",
                "Asseyez-vous. Si vous comptez rester, vous verrez pire assez vite.",
                "Je dois vous loger sans savoir si vous êtes fiable, si vous êtes malade, si vous volez ou si vous avez seulement manqué de chance. Pardonnez-moi si je garde mes distances.",
                "Il pose deux doigts sur la ligne du séjour.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Quelqu’un tousse derrière le rideau. Le médecin répond « j’arrive » sans quitter votre fiche des yeux.",
                "Il vous indique la chaise d’un geste court.",
                "Faites-moi gagner du temps et je vous rendrai la politesse.",
                "Le Conseil vous a laissé entrer. Le Conseil ne dort pas dans les Bas Quartiers et ne partage pas ses outils avec les nouveaux. Gardez ça en tête.",
                "Le charbon touche enfin le papier.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le cabinet est plus froid que la salle commune. Une fissure court derrière l’armoire jusqu’au plafond, bouchée par endroits avec de la pâte grise.",
                "Le médecin vérifie votre nom deux fois avant de parler.",
                "Asseyez-vous. Si quelque chose ne colle pas dans vos réponses, je préfère le voir tout de suite.",
                "Si vos réponses changent entre ici, la Porte et le Conseil, ce ne sera pas moi qu’on viendra interroger en premier.",
                "Il attend, charbon en main.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Vous entrez au moment où le médecin jette une bande souillée dans un seau. Il referme le couvercle avec le talon.",
                "Il ouvre votre dossier sans un mot d’accueil.",
                "La chaise. On vous a fouillé les poches à la Porte ? Bien. Ça m’épargne une question.",
                "J’en ai d’autres. Rien de personnel : le Bastion a survécu assez longtemps pour se méfier des gens avant de les connaître.",
                "Il cherche une page encore lisible dans le registre.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une plainte monte de la pièce voisine. Le médecin s’immobilise une seconde, écoute, puis décide que quelqu’un d’autre s’en occupe.",
                "Il revient à vous en tapotant le bord du bureau du bout des doigts.",
                "Asseyez-vous. Réponses courtes, s’il vous plaît.",
                "Plus vite on vous donne un toit, plus vite on saura si vous êtes capable de le garder sans que le quartier entier vienne se plaindre.",
                "Le formulaire craque sous ses doigts.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ]
        ],
        "rejecting": [
            [
                "Le médecin ne vous fait pas signe d’entrer ; vous finissez par le faire quand même. Le rideau retombe derrière vous.",
                "Il lit votre nom, puis lève les yeux avec l’air de quelqu’un qui vient de retrouver une erreur dans un registre.",
                "La chaise. Et ne touchez à rien.",
                "On me demande de trouver un lit à un inconnu alors que des gens d’ici dorment déjà à trois. Vous comprendrez si je ne fête pas votre arrivée.",
                "Le charbon frappe deux fois contre la table.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le cabinet est étroit, mais le médecin réussit quand même à vous laisser debout au milieu comme un meuble mal placé.",
                "Il termine son annotation avant de vous regarder.",
                "Asseyez-vous. Vous prenez déjà assez de temps comme ça.",
                "Le Conseil vous a laissé passer. Très bien. Il a seulement oublié de construire la chambre qui va avec.",
                "Il ouvre votre dossier d’un geste sec.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une bassine déborde presque d’instruments sales. Le médecin pousse vos papiers entre deux plateaux sans prendre la peine de dégager la table.",
                "Son regard s’arrête sur votre bande de nouvel arrivant et ne remonte pas jusqu’à votre visage.",
                "La chaise. Répondez, puis laissez-moi retourner aux malades.",
                "Chaque nouveau dit qu’il travaillera, aidera, ne dérangera personne. Quelques semaines plus tard, c’est toujours quelqu’un d’autre qui paie la différence.",
                "Il pose la pointe du charbon sur votre nom.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le Bourdon roule longtemps sous les dalles. Le médecin n’attend pas qu’il disparaisse complètement pour parler.",
                "Il doit hausser la voix, ce qui n’améliore pas son humeur.",
                "Asseyez-vous. Et parlez assez fort pour que je n’aie pas à vous faire répéter.",
                "Je soigne déjà ceux qui vivent ici. Maintenant je dois aussi loger ceux qui viennent voir s’il reste quelque chose à prendre.",
                "Il tire le registre vers lui d’un coup.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "La toile derrière vous ne ferme pas complètement. Dans la fente, quelqu’un de la salle d’attente vous regarde avant de se faire rabrouer.",
                "Le médecin ne prend même pas la peine de tirer le rideau davantage.",
                "La chaise. Si vous vouliez de l’intimité, il fallait venir avec une porte.",
                "Vous avez voulu entrer dans le Bastion. Très bien. Le Bastion, lui, n’a rien demandé.",
                "Il mouille la pointe du charbon avec la langue, sans vous quitter des yeux.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le lit d’examen est occupé par un tas de couvertures pliées. La chaise libre est bancale et personne ne vous avertit.",
                "La chaise bascule dès que vous vous asseyez. Le médecin regarde, sans rien dire.",
                "Si vous tombez de ça, je vous soignerai après le formulaire.",
                "J’ai une salle pleine de gens qui ont déjà prouvé qu’ils servaient à quelque chose ici. Vous, pas encore.",
                "Il tourne une page du registre.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Une goutte tombe du plafond dans un seau entre vous et le bureau. Le médecin ne semble plus l’entendre.",
                "Il passe votre dossier sous la lampe et grimace devant une ligne écrite à la Porte.",
                "Asseyez-vous. Je suppose qu’on n’a pas réussi à vous décourager avant moi.",
                "Ne prenez pas le lit qu’on va vous donner pour une bienvenue. C’est juste plus simple que de ramasser un corps devant les portes demain matin.",
                "Il rature quelque chose d’un trait noir.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le médecin finit de se laver les mains dans une eau déjà rose. Il les sèche sur un chiffon raide avant de prendre votre dossier.",
                "Son regard vous mesure sans curiosité.",
                "La chaise. Faites court.",
                "Le Bastion est plein de gens qui ont perdu une maison, une famille ou un morceau d’eux-mêmes. Votre arrivée ne vous donne pas la priorité sur eux.",
                "Il ouvre la page des logements sans douceur.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Le cabinet ressemble à un débarras médical : caisses, fioles, vieux bandages, formulaires, tout empilé jusqu’à la fenêtre.",
                "Le médecin cherche votre fiche sous une autre, la trouve, puis soupire.",
                "Asseyez-vous. Voilà, vous avez déjà gagné quelque chose : une chaise.",
                "Ce lit, il faudra bien le prendre à quelqu’un d’autre. Alors épargnez-moi au moins le couplet sur la chambre correcte que vous mériteriez.",
                "Il trouve enfin une ligne vide.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ],
            [
                "Un appel vient de la salle d’attente. Le médecin répond qu’il arrive dans une minute, puis vous regarde comme si cette minute vous appartenait déjà trop.",
                "Votre dossier reste fermé sous sa main.",
                "La chaise. Je veux une réponse, pas une histoire.",
                "Le Conseil vous a fait entrer sans me demander si nous avions la place, les rations ou la patience. Je ne peux m’occuper que de la place.",
                "Il ouvre enfin le dossier.",
                "Combien de temps comptez-vous rester au Bastion ?"
            ]
        ]
    }
});
