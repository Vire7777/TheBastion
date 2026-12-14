"use strict";

/* French texts for 57b-private-confidences.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const pc245Copy = {
        fr: {
            "request.warm": "Vous alliez partir quand on vous rappelle à voix basse, après une hésitation : « Attendez… J'aurais quelque chose à vous demander. »",
            "request.wary": "Une main se pose sur le bord de la table. « Vous partez ? Je… attendez. Il faut que je parle à quelqu'un. »",
            "request.hard": "« Restez un instant. » Le ton se veut sec, mais la main tremble. « J'ai besoin d'un avis. »",
            "account.debt": "« Je dois encore {amount} jetons. On me presse, et je n'ai plus de quoi tenir. Je ne sais même pas si je devrais vous le raconter. »",
            "account.wagePressure": "« On me retient une partie de ma paie. C'est une manière de me rappeler qui décide si je mange. »",
            "account.bedThreat": "« On menace de me retirer ma couche. Chaque nuit je me demande où je serai demain. »",
            "account.secretThreat": "« Quelqu'un sait quelque chose sur moi. Il suffit qu'on me le rappelle, et j'obéis. Pas ici. Je ne peux pas en parler ici. »",
            "account.serviceDemand": "« Je devais des jetons. Maintenant, on me demande des services à la place. J'ai essayé de dire non. On m'a rappelé ce que je devais. »",
            "detail": "« C'est {other}. Je ne sais plus à qui me fier. »",
            "account.heard": "Confidences d'une personne impliquée dans l'affaire.",
            "chronicle.title": "Confidence de {name}",
            "chronicle.entry": "Au jour {day}, {name} m'a confié : {speech} Ce sont ses paroles, pas une preuve.",
            "choice.listen": "Écouter jusqu'au bout",
            "choice.askWho": "Demander de qui il s'agit",
            "choice.help": "Donner quelques jetons pour l'aider",
            "choice.support": "Promettre de l'écouter et de lui apporter son soutien",
            "choice.sideHolder": "Prendre le parti de la personne qui exerce la pression",
            "choice.demandMoney": "Exiger des jetons pour garder le silence",
            "choice.demandIntimate": "Exiger une faveur intime sous menace de divulgation",
            "choice.decline": "Refuser de vous mêler de cette histoire",
            "noMoney": "Vous n'avez pas assez de jetons, ou cette personne ne peut pas en recevoir davantage.",
            "unavailable": "Cette conversation ne peut plus continuer de cette façon.",
            "result.help": "Vous lui remettez {amount} jetons. « Vous n'avez pas acheté ma confiance. Mais je m'en souviendrai. »",
            "result.support": "« Peut-être que vous le pensez vraiment. Je verrai bien. »",
            "result.sideHolder": "Le visage se ferme d'un coup. « Je n'aurais pas dû vous parler. »",
            "result.decline": "« Très bien. J'aurais dû m'en douter. » La conversation s'arrête.",
            "result.moneyTaken": "Sous la menace, {amount} jetons glissent sur la table vers vous, un par un. Pas un regard ne les accompagne.",
            "result.moneyRefused": "« Je n'ai rien à vous donner. » Les mains tremblent, mais la mâchoire reste serrée.",
            "result.coerced": "La menace l'emporte. La personne cède à l'exigence intime. Rien dans cette contrainte ne constitue un consentement ; elle vous évite désormais.",
            "result.rejectedCoercion": "« Non. Même si vous racontez tout. » La personne s'écarte, terrifiée et furieuse.",
            "echo.playerSupportedPrivate.warm": "« Vous avez voulu m'aider. J'ai encore du mal à croire que quelqu'un puisse le faire sans facture. »",
            "echo.playerSupportedPrivate.wary": "« Ce que vous avez fait, je ne l'oublie pas. Ce que je risque non plus. »",
            "echo.playerSupportedPrivate.hard": "« J'accepte votre geste. Ne venez pas me parler de sauvetage pour autant. »",
            "echo.playerExploitedPrivate.warm": "« Je vous ai raconté ma peur et vous en avez fait un prix. Je me souviens. »",
            "echo.playerExploitedPrivate.wary": "« Ne me parlez pas de confiance. Je vérifie les portes avant de vous répondre. »",
            "echo.playerExploitedPrivate.hard": "« Vous m'avez fait peur. Je compte les jours, pas vos excuses. »",
            "echo.playerBetrayedPrivate.warm": "« Entre nous deux, vous avez cru le plus fort. Maintenant, je sais. »",
            "echo.playerBetrayedPrivate.wary": "« Je ne vous confierai plus rien. »",
            "echo.playerBetrayedPrivate.hard": "« Vous avez choisi votre camp. Moi aussi. »",
            "echo.playerRefusedPrivate.warm": "« Je n'aurais pas dû vous demander. Mais je devais essayer. »",
            "echo.playerRefusedPrivate.wary": "« Les refus s'empilent. J'apprends à me taire. »",
            "echo.playerRefusedPrivate.hard": "« Vous n'avez rien promis. Je n'attendais pas mieux. »"
        }
    };
    for (const [lang, copies] of Object.entries(pc245Copy)) {
        for (const [part, value] of Object.entries(copies))
            setup.translations[lang][`npc.private245.${part}`] = value;
    }
}

for (const [lang,lines] of Object.entries({
    fr:["« C'est {other}. Je ne sais plus à qui me fier. »","« Le nom que vous me demandez, c'est {other}. Je préférerais ne pas le répéter. »","« {other}. Voilà. Maintenant vous savez qui me met dans cette situation. »","« Je parle de {other}. Ne lui dites pas tout de suite que j'ai prononcé son nom. »"]
})) lines.forEach((text,index)=>{setup.translations[lang][`story248.private.detail.${index}`]=text;});
