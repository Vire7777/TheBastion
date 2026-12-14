"use strict";

/* French texts for 74-adult-relationship-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
    const copy={
        fr:{
            "ask":"Ça va, ces jours-ci ?",
            "taken.heard":"Ce qu'un proche raconte après une sélection",
            "rift.heard":"Ce qu'un proche raconte d'une relation difficile",
            "taken.first.missing":"« Quand ils ont appelé {other}, j'ai attendu une seconde de trop. Comme si quelqu'un allait dire qu'il y avait une erreur. C'est idiot, je sais. »",
            "taken.first.relieved":"« Les Brûleurs ont emmené {other}. Et ça m'a soulagé. Oui. On peut se sentir mieux sans quelqu'un et avoir peur de ce que ça dit de soi. »",
            "taken.first.conflicted":"« {other}... Les Brûleurs ont dit ce nom et j'ai pensé deux choses en même temps. Pas deux choses très compatibles, d'ailleurs. »",
            "taken.first.unfinished":"« Je devais encore parler à {other}. Pas forcément pour arranger les choses. Juste pour les dire en face. C'est un peu tard, maintenant. »",
            "taken.first.distant":"« Ils ont emmené {other}. On se connaissait, oui. Je ne vais pas nous inventer une grande histoire pour me donner le beau rôle. »",
            "taken.later.missing":"« Je cherche encore {other} du regard quand j'entre quelque part. Je sais pourtant que je ne l'y trouverai pas. Le corps est parfois plus lent que la tête. »",
            "taken.later.relieved":"« Il y a des jours où je respire mieux, depuis le départ de {other}. Ça me gêne de le dire. Et pourtant, je viens de le dire. »",
            "taken.later.conflicted":"« Hier, j'ai ri en repensant à {other}. Puis je me suis demandé si j'avais le droit. Je n'ai pas trouvé de réponse très convaincante. »",
            "taken.later.unfinished":"« Je refais dans ma tête ce que j'aurais voulu dire à {other}. Là, je trouve toujours les bons mots. Évidemment. »",
            "taken.later.distant":"« On me demande si {other} me manque. Je ne sais pas quoi répondre. On n'a pas besoin de fabriquer de la peine pour être décent, si ? »",
            "taken.final.missing":"« J'ai cessé d'attendre {other} à chaque coin de couloir. Pas tout à fait, en fait. Disons que ça arrive moins souvent. »",
            "taken.final.relieved":"« Ça ne me fait toujours pas la peine que les autres attendent. Les Brûleurs ont emmené {other}, je sais. Je sais aussi ce que cette relation me coûtait. »",
            "taken.final.conflicted":"« Je peux encore lui en vouloir, à {other}. Et regretter de ne plus l'avoir devant moi. Les deux tiennent très bien ensemble, apparemment. »",
            "taken.final.unfinished":"« J'avais préparé une réponse pour {other}. Une très bonne, même. Je crois que je vais devoir la garder pour moi. »",
            "taken.final.distant":"« {other} faisait partie du décor de mes journées. Maintenant, il y a un trou. Du chagrin ? Pas forcément. Un trou, c'est tout. »",
            "rift.first.missing":"« Avec {other}, on s'est éloignés. C'est bête : je tiens encore à savoir ce que {other} pense de moi. »",
            "rift.first.relieved":"« On ne se comprend plus, {other} et moi. Au moins, je rentre sans préparer une nouvelle dispute. Ça a son charme. »",
            "rift.first.conflicted":"« {other} m'agace. Et la première chose que j'ai voulu faire après notre désaccord, c'était d'aller lui raconter. Cherche l'erreur. »",
            "rift.first.unfinished":"« J'aurais dû dire ça autrement à {other}. Ou pas. Tu vois, je suis encore en train de préparer mon discours. »",
            "rift.first.distant":"« {other} et moi, on n'est pas d'accord. Ça arrive. Je ne vais pas transformer ça en grande tragédie. »",
            "rift.later.missing":"« Je pourrais aller reparler à {other}. Je le sais. C'est peut-être pour ça que je trouve autant de raisons de ne pas le faire. »",
            "rift.later.relieved":"« J'avais peur de regretter cette distance avec {other}. Pour le moment, je dors mieux. On verra bien. »",
            "rift.later.conflicted":"« J'ai croisé {other} et j'ai failli sourire. Puis je me suis rappelé pourquoi on s'évitait. Ça fait beaucoup de calculs pour un sourire. »",
            "rift.later.unfinished":"« Je crois que {other} attend des excuses. Peut-être que moi aussi. À ce rythme, on va attendre longtemps. »",
            "rift.later.distant":"« On fait chacun notre vie, {other} et moi. Si un jour on reparle normalement, tant mieux. Sinon... il y a du travail. »"
        }
    };
    for(const [lang,dict] of Object.entries(copy)){
        const translations=setup.translations[lang];
        for(const [key,text] of Object.entries(dict))translations[`adult049.${key}`]=text.trim();
    }
})();
