"use strict";

/* French texts for 59a-youth-reactions-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
    const copy = {
        fr: {
            "taken.missing": "« Les Brûleurs ont emmené {other}. Je regarde encore du côté où on se croisait. Je le fais sans réfléchir, c'est ça le pire. »",
            "taken.relieved": "« Les Brûleurs ont pris {other}. J'ai pensé : enfin. Oui, j'ai pensé ça. Pas la peine de me regarder comme ça. »",
            "taken.conflicted": "« Quand les Brûleurs ont dit le nom de {other}, j'ai rien compris à ma propre tête. Je voulais être content. C'est plus compliqué. »",
            "taken.unfinished": "« Les Brûleurs ont emmené {other}. On avait encore des choses à régler. Maintenant je peux m'énerver tout seul, super. »",
            "taken.distant": "« Oui, les Brûleurs ont pris {other}. Je connaissais ce nom. Je vais pas inventer qu'on était inséparables. »",
            "early.missing": "« Je m'attends encore à voir {other}. Et puis je me rappelle. Ça arrive au milieu d'une corvée, pour rien. »",
            "early.relieved": "« Depuis qu'ils ont emmené {other}, je suis plus tranquille. Voilà. Je peux dire ça sans qu'on me demande de pleurer ? »",
            "early.conflicted": "« Ça devrait me faire plaisir, non ? {other} n'est plus là pour me chercher des histoires. Mais j'ai personne contre qui râler. Ça m'énerve encore plus. »",
            "early.unfinished": "« J'en voulais à {other}. Je ne sais même pas si j'aurais pardonné. Maintenant je peux plus décider. »",
            "early.distant": "« J'ai connu {other}, oui. Je pense parfois à cette histoire. Pas tout le temps. Je sais pas ce que tu veux que je te dise. »",
            "late.missing": "« Ce qui me manque, c'est même pas une grande conversation avec {other}. C'est les petits trucs. Sa façon de souffler sur sa soupe avant de la boire. »",
            "late.relieved": "« Je vais pas faire semblant : sans {other}, je me sens mieux. Je m'en vante pas. Mais c'est comme ça. »",
            "late.conflicted": "« Je détestais me disputer avec {other}. Enfin, je croyais. Maintenant je me surprends à attendre la prochaine engueulade. C'est idiot, hein ? »",
            "late.unfinished": "« J'avais une réponse pour {other}. Une bonne, en plus. Je la répète dans ma tête. Tu vois le genre de bêtise ? »",
            "late.distant": "« On me demande parfois si {other} me manque. Je sais pas. Je me souviens, oui. C'est déjà quelque chose. »"
        }
    };
    const cooperative = {
        fr: {
            "taken.unfinished.bond": "« Les Brûleurs ont emmené {other}. J'avais même pas pensé à dire merci. Maintenant ça me paraît bête de ne pas l'avoir fait. »",
            "early.conflicted.bond": "« Ce jour-là, sans {other}, je m'en sortais pas. Ça me soulage encore, et je m'en veux de penser d'abord à moi. »",
            "early.unfinished.bond": "« Je me dis qu'il faudrait remercier {other}. Et puis je me rappelle. Je sais, ça va finir par rentrer. »",
            "late.conflicted.bond": "« J'ai aimé avoir {other} à mes côtés. C'est drôle, j'en veux presque à ce souvenir. Parce que maintenant il manque quelque chose. »",
            "late.unfinished.bond": "« J'avais un merci pour {other}. Je l'ai gardé pour plus tard, comme un imbécile. Voilà ce que ça donne, plus tard. »"
        }
    };
    for (const [language, lines] of Object.entries(cooperative))
        for (const [key, line] of Object.entries(lines))
            copy[language][key] = line;
    for (const [language, lines] of Object.entries(copy)) {
        for (const [key, line] of Object.entries(lines))
            setup.translations[language][`youth209.imprint048.${key}`] = line.trim();
    }
})();
