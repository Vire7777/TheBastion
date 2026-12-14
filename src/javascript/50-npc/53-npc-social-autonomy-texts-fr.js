"use strict";

/* French texts for 53-npc-social-autonomy-texts.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "npc.autonomy.ask": "Lui demander ce qui s'est pass\u00e9 avec un autre habitant",
    "npc.autonomy.unavailable": "Un haussement d'épaules, et le regard part ailleurs. Soit l'affaire est close pour de bon, soit vous n'en tirerez rien de plus.",
    "npc.autonomy.rumour.loan": "{actor} aurait prêté {amount} jetons à {target}. Prêté, insiste-t-on au comptoir, pas donné.",
    "npc.autonomy.rumour.aid": "Il paraît que {actor} a donné {amount} jetons à {target}. Sans rien demander. C'est ce dernier détail que les gens font répéter.",
    "npc.autonomy.rumour.refusal": "{target} aurait demandé de l'aide à {actor} et n'aurait rien obtenu. Pourquoi ? Chacun a sa théorie, et personne n'était là.",
    "npc.autonomy.rumour.quarrel": "{actor} et {target} auraient eu une dispute. Difficile de savoir sur quoi : les mots se perdent plus vite que l'histoire.",
    "npc.autonomy.rumour.reconcile": "On dit que {actor} et {target} se reparlent. Quant à savoir si c'est pardonné, ceux qui le racontent haussent les épaules.",
    "npc.autonomy.rumour.repayment": "{actor} aurait rendu {amount} jetons à {target}. Voilà au moins une histoire dont le montant semble clair.",
    "npc.autonomy.account.loan.actor": "« J'ai prêté {amount} jetons à {target}. J'aimerais bien être assez riche pour dire que je m'en fiche. Je m'en fiche pas. »",
    "npc.autonomy.account.loan.target": "« J'ai emprunté {amount} jetons à {actor}. Sur le coup, on souffle. Après, on se rappelle qu'emprunter, c'est pas gagner. »",
    "npc.autonomy.account.aid.actor": "« J'ai donné {amount} jetons à {target}. Donné, oui. Tu veux que je te trouve une raison bien compliquée ? »",
    "npc.autonomy.account.aid.target": "« {actor} m'a donné {amount} jetons. Moi, j'attendais la facture, tu vois ? [[actor|Il|Elle]] n'a rien demandé. Rien. Ça me travaille encore. »",
    "npc.autonomy.account.refusal.actor": "« J'ai dit non à {target}. J'avais mes raisons, je peux te les donner. Mais je sais ce que ça fait, un non, quand on vient demander de l'aide. J'en ai reçu. »",
    "npc.autonomy.account.refusal.target": "« J'ai demandé de l'aide à {actor}. Non. C'est vite raconté, hein ? Sur le moment, ça m'a paru plus long. »",
    "npc.autonomy.account.quarrel.actor": "« Avec {target}, ça a monté vite. J'ai fini par répondre au ton plutôt qu'aux mots. Je crois qu'on faisait ça tous les deux. »",
    "npc.autonomy.account.quarrel.target": "« {actor} et moi, ça a chauffé. Je pourrais te raconter une version où je suis parfaitement raisonnable. Elle aurait des trous. »",
    "npc.autonomy.account.reconcile.actor": "« J'ai reparlé à {target}. C'est pas devenu facile d'un coup. On a juste arrêté de faire comme si l'autre n'existait pas. »",
    "npc.autonomy.account.reconcile.target": "« {actor} est [[actor|venu|venue]] parler. J'avais préparé tout un discours dans ma tête. J'en ai dit beaucoup moins. »",
    "npc.autonomy.account.repayment.actor": "« J'ai rendu {amount} jetons à {target}. Ça fait toujours ça de moins à devoir. C'est ce que je me répète quand je regarde ma bourse. »",
    "npc.autonomy.account.repayment.target": "« {actor} m'a rendu {amount} jetons. J'avais dit que j'attendrais. Ça m'a pas empêché de les compter. »"
});

Object.assign(setup.translations.fr, {
    "npc.autonomy.rumour.solidarity": "{actor} aurait soutenu {target}. Quelqu'un parle d'un coup de main qui remonterait au jour {reasonDay}. Pour savoir, il faudrait le leur demander.",
    "npc.autonomy.account.solidarity.actor": "« J'ai soutenu {target}. Au jour {reasonDay}, quelqu'un l'avait fait pour moi. J'allais pas trouver ça normal quand c'est moi qui reçois, et compliqué quand c'est mon tour. »",
    "npc.autonomy.account.solidarity.target": "« {actor} a pris ma défense. Je pensais savoir ce que je dirais si quelqu'un faisait ça. En fait, j'ai cherché mes mots. »"
});
