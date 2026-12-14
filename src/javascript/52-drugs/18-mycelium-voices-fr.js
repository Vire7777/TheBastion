"use strict";

/* French texts for 18-mycelium-voices.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const translations = {
        fr: {
            "voice.dealerShortage": "« Plus rien. J'ai vendu mon dernier lot. Le prochain arrivage ? Quand il viendra. S'il vient. »",
            ask: "Lui demander comment ça va, ces derniers jours",
            noNews: "« Pas aujourd'hui. J'en ai assez dit pour l'instant. »",
            "voice.firstUse": "« J'ai essayé l'eau de mycélium, il y a quelques jours. Je ne sais pas encore ce qu'elle va me faire. Personne n'a l'air de le savoir, d'ailleurs. »",
            "voice.continuedUse": "« Je m'étais dit : une fiole, une seule. Maintenant, c'est plus vite fait de compter les jours sans. »",
            "voice.dependence": "« Je pensais pouvoir m'en passer. Maintenant, rien que l'idée de manquer me serre le ventre. »",
            "voice.withdrawal": "« Plus de fioles. Le manque me tient depuis le réveil, et il faut quand même aller travailler. Manger. Faire comme si. »",
            "voice.household": "« Quelqu'un de mon foyer va mal en ce moment. Je l'ai vu, mais je ne vais pas raconter sa vie à sa place. »",
            "voice.caregiver": "« Quelqu'un est passé me voir, pas en bon état. Les symptômes, je les vois. D'où ils viennent, je ne vais pas le deviner. »",
            "voice.preacher": "« J'ai vu quelqu'un souffrir. Ce que cette âme traverse, je l'ignore. Parfois, se taire et écouter, c'est la seule prière utile. »",
            "voice.artist": "« J'ai croisé quelqu'un d'épuisé, l'autre jour. Je l'ai regardé longtemps. Je me demande si je l'ai vu, au fond. »",
            "voice.scout": "« Les yeux creux, les mains qui ne tiennent pas en place… je connais ces signes-là. Ce qui l'a mené là, par contre, aucune idée. »",
            "voice.supportPractical": "« J'ai gardé votre idée, pour organiser mes journées. Le manque ne part pas pour autant. Mais le matin, au moins, je sais par quoi commencer. »",
            "voice.supportArtistic": "« J'ai repensé à ce que vous m'avez dit. En parler sans tout expliquer… ça aide un peu. Le manque est toujours là, remarquez. »",
            "help.inventive": "Inventif : l'aider à organiser ses tâches pour les jours difficiles",
            "help.artisticMind": "Esprit artistique : lui proposer d'en parler, sans jugement",
            "support.inventive": "« Commencer par ce que j'arrive encore à faire, c'est ça ? » Un temps. « D'accord. Je vais essayer. »",
            "support.artistic": "« Je n'ai pas l'habitude de raconter ça… Laissez-moi chercher par où commencer. »"
        }
    };
    for (const [lang, lines] of Object.entries(translations)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`mycelium106.${key}`] = value;
    }

}
