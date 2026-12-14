"use strict";

/* French texts for 76-npc-opinions-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
const copy = {
fr: {
 "ask":"Que pensez-vous de… ?", "askYoung":"Que penses-tu de… ?", "intro":"De qui voulez-vous parler ?", "introYoung":"De qui veux-tu parler ?", "prompt":"Nom de l'habitant", "placeholder":"Tape au moins 3 caractères…", "minimum":"Saisis au moins trois caractères pour afficher les noms connus.", "noMatches":"Aucune personne connue ne correspond à cette recherche.", "cancel":"Retour à la conversation", "unavailable":"« Je ne vois pas de qui tu parles. »",
 "view.unknown":"« {other} ? Un nom, une tête que je croise de temps en temps. Le reste, je vais pas te l'inventer. »",
 "view.familiar":"« {other} ? On se connaît un peu. Pas assez pour que je te fasse tout un portrait. »",
 "view.friendly":"« {other} ? Oui, on s'entend bien. Quand on se croise, ma journée est un peu moins grise. »",
 "view.trust":"« {other} ? Je pourrais lui confier ma ration et dormir tranquille. Ici, ça ne court pas les rues. »",
 "view.complicated":"« Avec {other}, ça frotte souvent. Mais si tu me demandes si je m'en fiche… non. Pas vraiment. »",
 "view.hostile":"« {other} ? On n'arrive pas à se supporter. J'ai mes raisons, crois-moi. »",
 "view.cold":"« {other} et moi, on garde nos distances. C'est plus simple comme ça. »",
 "view.wary":"« {other} ? Je fais un détour quand je peux. Demande pas pourquoi. »",
 "story.loan.actor":"« J'ai prêté des jetons à {other}. Reste à savoir si je les reverrai. »",
 "story.loan.target":"« {other} m'a avancé quelques jetons quand j'étais à sec. C'est pas rien. »",
 "story.repayment.actor":"« J'ai remboursé {other}. Je voulais pas laisser traîner ça. »",
 "story.repayment.target":"« {other} m'a rendu une partie de ce que je lui avais prêté. C'est déjà ça. »",
 "story.loanRepaid":"« J'ai prêté des jetons à {other}. Remboursé jusqu'au dernier, et j'ai même pas eu à réclamer. »",
 "story.borrowedRepaid":"« {other} m'avait avancé des jetons. J'ai tout rendu, jusqu'au dernier. Ça enlève un poids. »",
 "story.loanPartial":"« J'ai prêté des jetons à {other}. Une partie est revenue. Le reste, j'attends. »",
 "story.borrowedPartial":"« {other} m'avait avancé des jetons. J'ai commencé à rendre. Petit à petit. »",
 "story.quarrel.actor":"« On s'est disputés récemment, {other} et moi. Pas très glorieux. »",
 "story.quarrel.target":"« {other} m'a cherché des histoires, l'autre jour. Je m'en serais bien passé. »",
 "story.reconcile.actor":"« J'ai essayé de faire la paix avec {other}. On va voir ce que ça donne. »",
 "story.reconcile.target":"« {other} a fait le premier pas. On se reparle, doucement. »",
 "story.aid.actor":"« J'ai donné un coup de main à {other}, l'autre jour. Rien d'héroïque. »",
 "story.aid.target":"« {other} m'a donné un coup de main, l'autre jour. J'ai pas oublié. »",
 "story.refusal.actor":"« {other} m'a demandé un service. J'ai dit non. »",
 "story.refusal.target":"« J'ai demandé un service à {other}. Non, sans même réfléchir. Je retiens. »",
 "story.theft.actor":"« J'ai pris quelque chose à {other}. Je vais pas te raconter que c'était propre. »",
 "story.theft.target":"« {other} m'a volé une ration. Alors oui, maintenant, je compte mes affaires deux fois. »",
 "story.betrayal.actor":"« Avec {other}, ça a mal fini, et c'est en partie ma faute. J'aime mieux pas raconter. »",
 "story.betrayal.target":"« {other} m'a fait du tort. Ça se répare pas avec un sourire et une tape dans le dos. »"
}
};
for(const [lang,terms] of Object.entries(copy)){
    Object.assign(setup.translations[lang],Object.fromEntries(Object.entries(terms).map(([key,val])=>[`opinion050.${key}`,val.trim()])));
}
})();
