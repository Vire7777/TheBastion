"use strict";

/* French housing examination originally exposed fewer variants than the other
 * three languages.  These additional scenes use new authored observations and
 * tone-specific remarks, while retaining the stable existing advice on housing
 * conditions and the same doctor's persistent opinion of the roommate.
 * Each of the 20 possible index values now selects a distinct full scene. */
const frenchHousing = setup.Housing.copy.fr;
const scenes = [
    "Le cabinet du médecin tient dans un coin de l'infirmerie où le plafond fuit. Une goutte tombe sur votre dossier ; il recule sa chaise et l'essuie du pouce.",
    "Le cabinet n'est fermé que par un rideau, qui laisse passer l'air froid de la salle d'attente. Le médecin en coince le bas sous un registre épais.",
    "Derrière le rideau : un bureau bancal, deux chaises, et à leurs pieds un bol de pâtée d'insectes qui refroidit depuis des heures. Le médecin n'a pas eu le temps d'y toucher.",
    "Vous passez le rideau du cabinet au moment où une infirmière y glisse un billet. Le médecin le lit, le plie en quatre et le met dans sa poche.",
    "Le cabinet du médecin tient dans un renfoncement de l'infirmerie. Sur l'étagère, une fiole presque vide tinte chaque fois que le Bourdon monte d'un cran.",
    "Derrière le rideau, le médecin est déjà assis, un bâton de charbon à la main. La pointe casse au moment où vous entrez ; il en prend un plus court sans un mot.",
    "Dans la salle voisine, un blessé réclame de l'eau. Le médecin finit d'écrire votre nom en haut d'une fiche avant de répondre par-dessus le rideau : « J'arrive. »",
    "Le cabinet n'a pas de porte, seulement un rideau, et chaque courant d'air soulève la feuille des admissions malgré la petite paire de ciseaux posée dessus.",
    "Une seule lampe éclaire le cabinet, derrière le rideau. Elle suffit à peine pour lire la date que le médecin vient d'écrire en tête de votre dossier.",
    "Derrière le rideau du cabinet, le médecin frotte une tache de sang séché sur sa manche. Elle ne part pas ; il finit par renoncer."
];
const doctorWords = {
    acceptable: [
        "Je ne vais pas vous demander toute votre histoire. Ce que vous ferez demain m'en dira plus, et ça prendra moins de place dans le registre.",
        "Vous ne réclamez pas de faveur, au moins. Ça me change de la matinée.",
        "Un lit ne guérit rien, je suis bien placé pour le savoir. Mais on travaille mieux quand on a dormi.",
        "Si quelque chose ne va pas, venez me voir avant que ce soit une urgence. Des urgences, j'en ai déjà plein le couloir.",
        "Personne ici ne vous doit d'amitié. Une chance honnête, en revanche, oui. Je vais essayer de m'y tenir.",
        "J'ai vu de nouveaux arrivants tenir et des anciens partir. Le Bastion n'a pas toujours raison sur les gens.",
        "Il vous faut un endroit d'où vous lever demain matin. Ça, au moins, je peux vous le trouver. Le reste vous regarde.",
        "Un toit ne fera pas de vous quelqu'un d'ici. Mais on devient rarement quelqu'un d'ici en dormant dehors.",
        "Je ne vous demande pas de promesses. Juste ceci : si vous voyez quelque chose de grave, ne vous taisez pas pour qu'un autre paie à votre place.",
        "On manque de chambres, et on manque de soins. Si je vous donne l'une, ne venez pas me réclamer l'autre pour un rhume. Vous avez l'air de comprendre ça."
    ],
    wary: [
        "Il me reste deux adresses et trop peu de certitudes sur vous. Je ferai avec ce que j'ai.",
        "Je ne signerai pas que je vous fais confiance. Seulement que je vous ai vu aujourd'hui.",
        "Ici, les gens ont parlé de vous avant que vous ouvriez la bouche. Évitez de leur fournir la suite.",
        "Si je me trompe sur vous, quelqu'un me le rappellera. Je préférerais qu'on me laisse l'oublier.",
        "Je vous signe une chambre. Pas une recommandation. N'allez pas brandir ce papier ailleurs comme si c'en était une.",
        "Je n'ai pas l'énergie de deviner qui vous êtes. Je vais regarder, c'est tout. J'ai l'habitude.",
        "On vous posera d'autres questions. Je vous conseille de garder les mêmes réponses, surtout si elles sont vraies.",
        "Un toit, je peux vous en inscrire un. Une réputation, non. Celle-là, c'est vous qui la fabriquerez.",
        "Faites attention aux dettes que vous acceptez. Ce sont parfois les premières choses qu'on sait d'un nouvel arrivant.",
        "Je connais les chambres. Vos intentions, beaucoup moins. Tâchez qu'elles ne me donnent pas plus de travail que les chambres."
    ],
    rejecting: [
        "Je suis médecin, pas distributeur de secondes chances. Le Conseil semble l'avoir oublié.",
        "Gardez vos justifications pour les gens qui auront le temps de les écouter. Moi, j'ai des malades.",
        "On n'a pas le droit de refuser un lit à quelqu'un parce que sa tête ne nous revient pas. Remerciez le règlement.",
        "Un nom de plus, c'est une ration de plus. J'aimerais que ce soit aussi deux mains de plus. On verra.",
        "Vous aurez une adresse en sortant d'ici. Mon estime, n'y comptez pas, et n'allez pas perdre l'adresse en courant après.",
        "J'écris votre nom parce qu'on me l'ordonne. Ce que les voisins en feront, ce n'est pas mon affaire.",
        "Ne commencez pas par vous excuser, j'en entends toute la journée. Les gens qui réparent ce qu'ils ont cassé, beaucoup moins.",
        "Vous voulez être cru ? Commencez par revenir demain sans que quelqu'un ait eu à se plaindre de vous.",
        "Si le quartier ne veut pas de vous, vous reviendrez ici. Il n'y a pas de porte, juste un rideau. Ça ne veut pas dire qu'il s'ouvrira.",
        "Je n'ai que deux mauvaises chambres et aucune bonne nouvelle. Décidez avant que quelqu'un prenne votre place."
    ]
};
const choiceScenes = [
    "Le médecin repousse la pile de dossiers pour faire apparaître deux lignes encore vierges.",
    "Le médecin range une fiole, puis tire le registre jusqu'au bord de la table.",
    "Le Bourdon fait vibrer une boucle de ceinture sur le bureau. Le médecin l'immobilise d'un doigt.",
    "Un enfant tousse dans la pièce voisine. Le médecin baisse la voix plutôt que de fermer le rideau.",
    "La lumière manque. Le médecin rapproche la lampe des deux adresses griffonnées à la hâte.",
    "Le médecin lit votre numéro de dossier à mi-voix, vérifie une dernière fois, puis prend une clé.",
    "Un bruit de pas précipités passe dans le couloir. Le médecin attend qu'il s'éloigne.",
    "Le bas du formulaire est déjà noirci de deux traits de charbon. Le médecin pose la pointe sur la troisième case et attend.",
    "La table tremble lorsqu'une civière heurte le mur de la salle d'attente.",
    "Le médecin ferme son registre, puis le rouvre aussitôt à la page des logements.",
    "La lampe se met à fumer. Le médecin pince la mèche entre deux doigts, grimace, et reprend.",
    "Le rideau bouge sans que personne n'entre. Le médecin relève la tête puis revient à vous."
];
const choiceWords = {
    acceptable: [
        "Ne perdez pas votre temps à deviner ce que les gens pensent de vous. Trouvez du travail et gardez-le. Une journée honnête ne vous fera pas d'amis, mais ça se remarque.",
        "Vous allez faire des erreurs ici, tout le monde en fait. Le tout, c'est de revenir les réparer au lieu de les laisser au voisin.",
        "Un visage nouveau, on le regarde. Des mains qui aident, on finit par leur parler. Faites-vous connaître, mais ne vous vendez pas au premier qui demande.",
        "Si un voisin vous parle sèchement, ce n'est pas forcément votre faute. S'il vous demande de l'aide, écoutez avant de promettre.",
        "N'essayez pas de vous expliquer, personne n'écoutera. Rendez-vous utile à quelqu'un, et regardez qui vous dit encore merci le lendemain.",
        "Personne ne va vous présenter aux gens, ici. Vous les rencontrerez dans la file des rations ou au travail, avec quelque chose de cassé entre les mains.",
        "Il y a des gens convenables ici, et des gens qui ont peur de l'être. Prenez le temps d'apprendre la différence avant de faire confiance.",
        "Vous ne connaissez rien du quartier, c'est normal, vous venez de passer la Porte. Mais cette excuse-là vous durera quelques jours. Pas des semaines.",
        "Je peux vous donner une adresse. La tranquillité, non. Faites attention à ce que vous promettez : les ennemis, ici, on se les fait surtout comme ça.",
        "La Porte ne fait entrer que des inconnus. Ce qui fait d'eux des voisins se passe ensuite, dans les ateliers et les cours.",
        "Il vous faudra un revenu, évidemment. Et quelqu'un qui sache où vous trouver quand il y a du travail. Pour ça, soyez à l'heure : c'est plus rare qu'on ne croit.",
        "Je ne vous promets pas qu'on vous accueillera à bras ouverts. Mais j'ai vu des gens d'ici changer d'avis. Pas souvent. Ça arrive."
    ],
    wary: [
        "Le quartier regarde davantage qu'il ne parle. Trouvez un travail avant que d'autres décident de votre réputation en votre absence.",
        "Je préfère une promesse modeste que vous tiendrez à une grande déclaration que je devrai expliquer demain.",
        "Si vous avez menti à la Porte, je finirai par le savoir. Si vous avez dit vrai, donnez aux autres le temps de s'en apercevoir.",
        "Ne confondez pas un toit avec une invitation. Les voisins défendent ce qu'ils possèdent et parfois aussi ce qu'ils craignent de perdre.",
        "Le travail peut vous ouvrir une porte, mais chaque porte a quelqu'un de l'autre côté. Renseignez-vous avant d'entrer.",
        "Vous n'avez pas encore d'ennemis. Pour que ça dure, n'empruntez rien que vous ne puissiez rendre.",
        "Un dossier propre ne vous donnera pas des amis. Un dossier sale vous en retirera quelques-uns avant même de les connaître.",
        "On vous jugera sur des bêtises, votre accent, votre façon de manger. Inutile d'y ajouter une vraie raison de vous surveiller.",
        "Cherchez une tâche honnête, même ingrate. Ce sera au moins quelque chose que les gardes auront du mal à contester.",
        "Gardez vos premières impressions pour vous. Les gens qui parlent trop tôt finissent souvent par parler au nom des autres.",
        "Personne ne vous demande de plaire. Mais vos dettes, vous les paierez, et là-dessus on ne négocie pas beaucoup.",
        "Aimez le Bastion ou non, ça m'est égal. Mais ici, quand vous faites une bêtise, c'est rarement vous qui la payez en premier."
    ],
    rejecting: [
        "Vous avez une place sur ce registre parce que je n'ai pas le droit de vous laisser dehors. N'en tirez aucune conclusion flatteuse.",
        "Trouvez du travail. C'est la seule chose qui fera avaler aux gens la ration qu'on va devoir vous donner.",
        "Si vous comptez vivre de la générosité des autres, vous découvrirez vite combien de temps elle dure ici.",
        "Je n'ai pas besoin de votre gratitude. Faites simplement en sorte que le quartier ne vienne pas me réclamer votre dossier demain.",
        "Tous les nouveaux me jurent qu'ils vont se débrouiller. Je les revois avant la fin de la semaine, à demander du crédit.",
        "Je ne vous défendrai pas devant les autres parce que vous avez dit merci deux fois en cinq minutes. Il faudra faire mieux.",
        "Ce que vous appelez de la malchance, le Conseil l'appelle une charge. Une ligne de plus dans ses comptes. Ne lui en donnez pas d'autres.",
        "Il existe des gens qui aident les inconnus. Ils sont rares et déjà fatigués. Ne les prenez pas pour des imbéciles.",
        "Vous trouverez peut-être quelqu'un pour croire à votre bonne volonté. Pour l'instant, je n'ai qu'une feuille à remplir.",
        "Il vous faut une chambre, oui. Mais ce qu'il vous faudrait surtout, c'est une raison pour que quelqu'un soit content de vous voir.",
        "Vous pouvez encore devenir utile. C'est tout ce que j'ai à vous offrir, alors ne le gaspillez pas.",
        "Je pourrais vous souhaiter bonne chance. Je préfère garder mon souffle pour les malades. Choisissez votre logement."
    ]
};
for (const tone of ["acceptable", "wary", "rejecting"]) {
    const originalOpenings = frenchHousing.doctorOpenings[tone];
    const originalChoices = frenchHousing.choicePassages[tone];
    if (!Array.isArray(originalOpenings) || originalOpenings.length !== 10
        || !Array.isArray(originalChoices) || originalChoices.length !== 8) {
        throw new Error(`French doctor source changed unexpectedly for ${tone}`);
    }
    for (let i = 0; i < 10; i++) {
        const voice = originalOpenings[(i + 4) % 10];
        const gesture = originalOpenings[(i + 7) % 10];
        originalOpenings.push([
            scenes[i], voice[1], voice[2], doctorWords[tone][i], gesture[4], voice[5]
        ]);
    }
    for (let i = 0; i < 12; i++) {
        const lodging = originalChoices[(i + 3) % 8];
        originalChoices.push([
            choiceScenes[i], choiceWords[tone][i], lodging[2], lodging[3], "{roommateOpinion}", lodging[5], lodging[6]
        ]);
    }
}
