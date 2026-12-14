"use strict";

/* French texts for 57-narrative-opportunities-texts.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "npc.opportunity.title": "Une affaire entre habitants",
    "npc.opportunity.activeCases": "Affaires sur lesquelles vous pouvez encore agir",
    "npc.opportunity.notebookItem": "Jour {day} — {target} ({source})",
    "npc.opportunity.status": "Jour {day} · Ce que vous savez : {source}",
    "npc.opportunity.rumour": "Une rumeur, rien de plus",
    "npc.opportunity.testimony": "Les paroles d'une personne impliquée",
    "npc.opportunity.verifiedEvidence": "Une version confrontée à des traces matérielles",
    "npc.opportunity.uncertainEvidence": "Des vérifications sans conclusion",
    "npc.opportunity.closed": "L'affaire a suivi son cours. Vous ne pouvez pas la défaire depuis cette pièce.",
    "npc.opportunity.noWitness": "Vous pouvez accuser dès maintenant. Mais vous pourriez d'abord parler aux personnes nommées.",
    "npc.opportunity.unavailable": "C'est trop tard, ou vous n'en savez pas assez.",
    "npc.opportunity.poor": "Votre bourse ne suit pas. Même la pâtée d'insectes se fait rare.",
    "npc.opportunity.action.question": "Demander sa version des faits",
    "npc.opportunity.action.inspect": "Comparer le registre de paie aux horaires (45 minutes)",
    "npc.opportunity.action.help": "Couvrir le manque avec vos propres jetons (15 minutes)",
    "npc.opportunity.action.confront": "Confronter le supérieur (30 minutes)",
    "npc.opportunity.action.bargain": "Tirer profit de la dette (30 minutes)",
    "npc.opportunity.action.silence": "Exiger des jetons pour taire la paie retenue (30 minutes)",
    "npc.opportunity.action.report": "Déposer une accusation officielle (45 minutes)",
    "npc.opportunity.statement.supports": "{name} regarde la porte. « Oui. On m'a pris quelque chose. J'étais là. » La voix tremble. La peur, ou le mensonge : de là où vous êtes, impossible de trancher.",
    "npc.opportunity.statement.denies": "{name} secoue la tête. « Vous avez mal entendu. Ne me mêlez pas à ça. » Un démenti ne prouve rien non plus.",
    "npc.opportunity.statement.evasive": "{name} fixe la pâtée grise. « Je n'ai rien à vous dire. » Le Bourdon remplit le silence.",
    "npc.opportunity.result.inconclusive": "Les chiffres sont tachés ; deux lignes ont été réécrites. Impossible d'établir ce qui s'est passé.",
    "npc.opportunity.result.supports": "Les heures travaillées et les jetons versés ne correspondent pas. Vous tenez mieux qu'une parole glanée dans un couloir.",
    "npc.opportunity.result.contradicts": "Les écritures contredisent l'accusation. Quelqu'un se trompe, ou se sert de la rumeur comme d'une arme.",
    "npc.opportunity.result.help": "Vous donnez {amount} jetons. La pression ne disparaît pas, mais il y aura peut-être à manger ce soir.",
    "npc.opportunity.result.silence": "Vous prenez {amount} jetons pour vous taire sur la paie retenue. L’ouvrier reste à la merci du supérieur, qui connaît désormais votre prix.",
    "npc.opportunity.result.bargain": "Vous obtenez {amount} jetons contre votre silence. Deux habitants ont vu de quel côté vous vous rangiez.",
    "npc.opportunity.result.confronted": "Pour l'instant, la pression cesse. Le supérieur, lui, n'a pas oublié votre visage.",
    "npc.opportunity.result.threatened": "Votre visite ne règle rien. Quelqu'un marmonne que les nouveaux devraient s'occuper de leurs affaires.",
    "npc.opportunity.result.upheld": "La plainte est retenue. Ce qui peut être rendu sort de la bourse du supérieur. En face, le supérieur fixe votre visage comme pour l'apprendre par cœur.",
    "npc.opportunity.result.wronglyUpheld": "L'accusation passe. Certains parlent de justice ; d'autres disent que le Conseil cherchait seulement un coupable.",
    "npc.opportunity.result.dismissed": "On écarte votre plainte. L'homme derrière le bureau ne lève même pas les yeux.",
    "npc.opportunity.ending.confronted": "On raconte que {actor} a cessé de faire pression sur {target}, du moins pour l'instant.",
    "npc.opportunity.ending.upheld": "La rumeur dit qu'une plainte contre {actor}, au sujet de {target}, a été acceptée.",
    "npc.opportunity.ending.wronglyUpheld": "Il paraît que {actor} a écopé d'une sanction après une plainte concernant {target}. Tout le monde n'y croit pas.",
    "npc.opportunity.ending.dismissed": "On dit que le Conseil a renvoyé une plainte impliquant {actor} et {target}.",
    "npc.opportunity.ending.resistPressure": "Il paraît que {target} a résisté aux exigences de {actor}. La cloche des ateliers a tout de même sonné.",
    "npc.opportunity.ending.reportPressure": "On raconte que {target} a dénoncé publiquement les pressions de {actor}.",
    "npc.opportunity.ending.submitPressure": "Il semble que {target} ait cédé à {actor}. Personne ne dit à quel prix."
});

Object.assign(setup.translations.fr, {
    "npc.opportunity.trace": "On en a parlé du côté de {location}. Depuis, les gens concernés ont pu aller ailleurs.",
    "npc.opportunity.tryAgain": "Une personne n’a rien voulu dire. Vous pouvez parler à l’autre, ou revenir un autre jour.",
    "npc.opportunity.action.questionAbout": "L’interroger sur l’affaire concernant {name}",
    "npc.opportunity.action.redeem": "Rembourser une partie de sa véritable dette (15 minutes)",
    "npc.opportunity.action.mediate": "Tenter de réconcilier les deux habitants (30 minutes)",
    "npc.opportunity.action.remember": "Lui reparler de l’aide que vous lui avez apportée",
    "npc.opportunity.result.redeemed": "Vous payez {amount} jetons sur la dette. Le créancier recompte les jetons, raye un chiffre et en écrit un plus petit. Personne ne vous dit merci.",
    "npc.opportunity.result.mediated": "Ils se reparlent, avec prudence. Rien n’est oublié, mais les mains se desserrent un peu.",
    "npc.opportunity.result.mediationFailed": "Ils vous écoutent juste le temps de dire non. En repartant, chacun prend soin de ne pas passer près de l'autre.",
    "npc.opportunity.memory.help": "« Ce jour-là, vous m’avez mis {amount} jetons dans la main. Je ne savais pas pourquoi. » Un silence. « J’ai tenu une semaine de plus. »",
    "npc.opportunity.memory.wary": "« Ce jour-là. {amount} jetons. » La somme est restée gravée. « Vous venez les réclamer, maintenant ? »"
});

Object.assign(setup.translations.fr, {
    "npc.opportunity.statement.loan.supports": "{name} compte des jetons imaginaires sur la table. « Oui, {other} et moi avons conclu un marché. Je ne sais pas ce qu’il va nous coûter. »",
    "npc.opportunity.statement.quarrel.supports": "{name} agrippe la table. « On s’est crié dessus, {other} et moi. Il y avait des témoins, pas des juges. »",
    "npc.opportunity.statement.bedThreat.supports": "{name} baisse la voix. « {other} peut me reprendre la couche. Après, je n’ai nulle part où dormir. »",
    "npc.opportunity.statement.secretThreat.supports": "{name} surveille la porte. « {other} sait quelque chose sur moi. Et s'en sert. Ne me demandez pas quoi. »"
});

Object.assign(setup.translations.fr = setup.translations.fr || {}, {
  "npc.opportunity.result.debtCleared": "Vous payez {amount} jetons et soldez la dette entière. Le créancier est payé : il n'a plus ce moyen de pression. La gratitude, elle, ne se commande pas.",
  "npc.opportunity.action.redeem": "Payer autant que possible sur la véritable dette (15 minutes)",
  "npc.lived.redeem.target.turning": "« Je croyais que cette dette finirait par tout m'enlever. Tu l'as réglée. Je peux enfin respirer. Je ne l'ai pas oublié. »",
  "npc.lived.redeem.target.turning.alt1": "« Je me souviens de ce jour-là. Tu as effacé ce que je devais. Tu n'imagines pas ce que c'était de se réveiller sans ce poids. »",
  "npc.lived.redeem.target.turning.alt2": "« Cette dette allait m'écraser. Tu m'en as libéré. Je ne peux pas te promettre de te rendre la pareille, mais je m'en souviens. »",
  "npc.lived.redeem.target.material": "« Tu m'as aidé à rembourser. Ce n'est pas fini, mais j'ai pu souffler un peu. »",
  "npc.lived.redeem.target.material.alt1": "« Tes {amount} jetons ont vraiment compté. Il reste une dette, mais merci. »",
  "npc.lived.help.target.turning": "« Ce soir-là, je n'avais rien. Ces {amount} jetons m'ont permis de tenir. J'y pense encore. »",
  "npc.lived.help.target.turning.alt1": "« Tu pensais peut-être faire un petit geste. Pour moi, c'est arrivé au seul moment où je ne pouvais plus m'en sortir. »",
  "npc.lived.help.target.material": "« Quand je n'avais presque plus de quoi manger, tu m'as aidé. Je m'en souviens. »",
  "npc.lived.help.target.material.alt1": "« Merci pour cet argent. Il est arrivé à un mauvais moment de ma vie, et ça a compté. »",
  "npc.lived.gossip.help.friendly": "« J'ai entendu dire que tu as aidé {name}. C'est quelqu'un qui compte pour moi. Je m'étais peut-être trompé sur toi. »",
  "npc.lived.gossip.help.friendly.alt1": "« {name} m'a raconté ce que tu as fait. Je n'étais pas là, mais je suis content que quelqu'un ait aidé. »",
  "npc.lived.gossip.help.hostile": "« Pourquoi tu as aidé {name} ? Tu ne sais donc pas ce que cette personne a fait ? »",
  "npc.lived.gossip.help.hostile.alt1": "« On m'a dit que tu as aidé {name}. Moi, je n'aurais pas levé le petit doigt. Enfin, c'est ton affaire. »",
  "npc.lived.gossip.help.reserved": "« Il paraît que tu as aidé {name}. Les gens en parlent. Je ne te connais pas assez pour juger. »",
  "npc.lived.gossip.help.reserved.alt1": "« {name} a parlé d'un service que tu lui as rendu. Je n'ai entendu que sa version. »",
  "npc.lived.gossip.redeem.friendly": "« {name} m'a dit que tu as payé sa dette. Je ne pensais pas qu'on ferait ça pour cette personne. »",
  "npc.lived.gossip.redeem.friendly.alt1": "« Je connais {name}. Il paraît que tu l'as sorti d'une dette écrasante. Cela change bien des choses pour cette personne. »",
  "npc.lived.gossip.redeem.hostile": "« On raconte que tu as payé la dette de {name}. Tu sais au moins qui tu viens de remettre sur pied ? »",
  "npc.lived.gossip.redeem.hostile.alt1": "« Tu as sorti {name} de ses dettes ? Tu regretteras cette générosité. »",
  "npc.lived.gossip.redeem.reserved": "« J'ai entendu que tu as réglé ce que devait {name}. Je n'étais pas là, je ne vais pas faire semblant de tout savoir. »",
  "npc.lived.gossip.redeem.reserved.alt1": "« Il paraît que {name} ne doit plus cet argent grâce à toi. C'est ce qu'on m'a raconté. »"
});
