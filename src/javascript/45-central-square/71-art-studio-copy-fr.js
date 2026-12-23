"use strict";

/* French texts for 71-art-studio-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
    const messages = {
    "fr": {
        "social.offer": "Proposer une œuvre commune",
        "social.unavailable": "Vous ne pouvez pas proposer une collaboration ici.",
        "social.collabAlready": "Vous avez déjà créé ensemble aujourd’hui. {name} a encore du travail.",
        "social.toolsNeeded": "{name} propose de commencer quand vous disposerez de vos outils.",
        "social.partsNeeded": "{name} examine le projet et compte sur ses doigts ce qui vous manque encore : {parts}.",
        "social.feeNeeded": "Il vous faut {fee} jetons pour les liants et la finition avant de travailler avec {name}.",
        "social.storageFull": "Vous avez trop d’œuvres en cours pour en commencer une nouvelle avec {name}.",
        "home.limit": "Chez vous, vous ne pouvez assembler que les deux petites œuvres : le mobile et la mosaïque. Pour les quatre autres, trouvez l'atelier des artistes dans les Bas Quartiers.",
        "studio.allRecipes": "Les établis et les outils partagés permettent ici les six œuvres. On y rencontre parfois des artistes occupés à leurs propres projets.",
        "demand": "Demande locale : {percent} %",
        "social.heading": "Les habitués de l’atelier",
        "social.empty": "Aujourd'hui, aucun des artistes habituels ne travaille ici. Ils ont aussi une vie ailleurs.",
        "social.working": "{name} travaille à sa table, au milieu de morceaux récupérés.",
        "social.talk": "Parler avec {name}",
        "social.exchange": "Échanger des idées (30 min)",
        "social.done": "Vous avez déjà échangé aujourd’hui.",
        "social.good": "{name} se penche sur votre idée et déplace deux pièces du bout du doigt. « Là. Non, là. Tu vois ? Maintenant, ça respire. » Vous voyez, et c'est un peu vexant.",
        "social.bad": "{name} vous écoute d'une oreille, les mains toujours occupées. « Mmh. Oui. Passe-moi le fil. » Vous passez le fil. C'est tout ce qu'on attendait de vous aujourd'hui.",
        "social.collabTitle": "Œuvre commune",
        "social.collabDesc": "Une œuvre née à deux, composée de tissu, de verre et de fil. Il faut être en confiance, apporter les pièces et disposer d’un peu de temps. {name} recevra 30 % des recettes nettes lorsque l’œuvre sera vendue.",
        "social.collab": "Créer une œuvre avec {name}",
        "social.collabLocked": "Il faut d'abord mieux vous connaître, et trouver l'autre ici, à sa table.",
        "social.collabSuccess": "Vous avez terminé ensemble une œuvre. {name} vous laisse choisir comment la vendre, à condition de recevoir sa part.",
        "recipe.jointAssemblage": "Assemblage à quatre mains"
    }
};
    for (const [lang, dict] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key,value] of Object.entries(dict)) setup.translations[lang][`art117.${key}`] = value;
    }
})();

(() => {
    const copy = {
        fr: {
            "title": "Réserve commune des artistes",
            "open": "Réserve commune",
            "intro": "La réserve appartient à tout l’atelier. Les artistes y ajoutent leurs trouvailles et utilisent des matériaux pour leurs propres œuvres. Les dons gagnent peu à peu leur respect ; ceux qui prennent sans contribuer finissent par être rappelés à l’ordre.",
            "status": "Réserve : {count}/{capacity} pièces. Votre contribution au collectif : {balance}.",
            "row": "Dans votre sac : {held} · En commun : {shared}",
            "depositAll": "Déposer tous mes matériaux (15 min)",
            "depositOne": "Déposer une pièce (15 min)",
            "takeOne": "Prendre une pièce (15 min)",
            "leave": "Quitter l’atelier",
            "group": "les artistes de l’atelier",
            "deposited": "Vous ajoutez vos trouvailles à la réserve commune. Le geste ne passe pas inaperçu.",
            "taken": "Vous emportez une pièce de la réserve commune.",
            "warning": "« Depuis quelque temps, tu prends plus que tu n’apportes », vous dit {name}. « Ces matériaux sont à tout le monde. Pensez aux autres. »",
            "expelled": "« On te l’avait dit », tranche {name}. « Les établis sont fermés pour toi. Reviens dans une semaine, et tâche de faire autrement. »",
            "denied": "Les artistes vous ont interdit l’accès à l’atelier. Vous pourrez revenir dans {duration}.",
            "oneDay": "un jour",
            "days": "{days} jours",
            "return": "Après une semaine, les artistes vous laissent revenir, mais restent sur leurs gardes."
        }
    };
    for (const [lang, texts] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, text] of Object.entries(texts)) setup.translations[lang][`art139.${key}`] = text;
    }
})();
