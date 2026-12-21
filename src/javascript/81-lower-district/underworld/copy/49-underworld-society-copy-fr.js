"use strict";
/* v0.2.073: living underworld copy, fr. */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "underworld073.whisperLeader": "— Qui en veut à qui ? répète le chef. Tu as une question plus précise ?\nVous dites que vous cherchez simplement à comprendre.\n— Moi aussi, parfois. Il esquisse un sourire, puis secoue la tête. — Mais je ne vais pas te donner des noms ni raconter leurs disputes. Tu veux leur version ? Parle-leur.",
    "underworld073.askLoyalty": "Lui demander ce qui se trame au sein du réseau",
    "underworld073.askRumour": "Lui demander ce qui est arrivé dans le quartier",
    "underworld073.askProof": "Lui demander pourquoi le parrain le vise",
    "underworld073.unknown": "Vous n’en savez pas assez pour aborder cette affaire.",
    "underworld073.tomorrow": "— Attends. On n'a pas déjà eu cette conversation aujourd'hui ?\nVous insistez.\n— Si. Je m'en souviens très bien. Ce n'est pas parce que tu reviens me voir que j'ai soudain autre chose à raconter.\nLa personne ne reprend pas la discussion.",
    "underworld073.evasions": "« Les affaires sont les affaires », dit-on devant vous. Une seconde personne émet un petit rire. « Tu répètes ça même quand tu n'es pas payé ? » La première reprend son verre. On ne vous donne aucune réponse.",
    "underworld073.whisperDanger": "{name} baisse la voix.\n— Tu veux savoir si je fais confiance aux autres ? Ça dépend à quel moment tu me le demandes.\nVous attendez.\n— Non, c'est pas une réponse. Je sais. Mais je vais pas te donner des noms parce que je suis de mauvaise humeur. Demain, je regretterais peut-être de les avoir dits. Ou pas.\n[[name|Il|Elle]] se recule. Vous avez entendu son amertume, pas une accusation que vous puissiez vérifier.",
    "underworld073.whisperCalm": "{name} baisse la voix sans cesser de regarder les dés. « On s'engueule. Pour l'argent, pour les tours de garde, pour savoir qui se retrouve dehors quand ça tourne mal. » Un joueur fait rouler les dés à nouveau. « Mais on continue à se parler. C'est déjà ça. »",
    "underworld073.noRumour": "— Il s'est passé quelque chose ?\n— Qu'est-ce que tu veux que je te dise ?\nVous attendez une réponse un peu plus précise. La personne finit par hausser les épaules.\n— Il y a toujours des histoires ici. Mais je n'en ai aucune que je puisse te raconter sans inventer la moitié.",
    "underworld073.rumourTheft": "— On raconte que des jetons ont disparu d'un logement.\n— Qui les a pris ?\n— C'est justement ce qu'on ne sait pas.\nL'autre attend tout de même un nom.\n— J'en ai pas. Arrête de me regarder comme si je te le cachais.\nVous entendez parler d'un vol, mais personne n'identifie son auteur.",
    "underworld073.rumourCollection": "— Il paraît qu'un collecteur est passé réclamer des jetons à quelqu'un du quartier.\n— Et il est reparti avec ?\n— C'est ce qu'on raconte.\n— Tu l'as vu ?\n— Non. Je t'ai dit ce qu'on raconte. Si tu veux un témoin, cherche quelqu'un d'autre.\nVous n'apprenez pas ce qu'il reste au foyer concerné.",
    "underworld073.rumourHelp": "— Il paraît que le réseau a donné des jetons à un foyer.\n— Donné ? demande quelqu'un. Pas prêté ?\n— J'en sais rien. On m'a dit qu'ils avaient donné de l'argent.\n— Et ils voudront quoi en échange ?\nLa première personne écarte les mains.\n— Tu me poses la question comme si je l'avais décidé.\nVous n'apprenez rien des conditions de cette aide.",
    "underworld073.rumourDispute": "— Encore une histoire qui circule sur le réseau, souffle quelqu'un.\n— Une dispute ?\n— Peut-être. Ou juste quelqu'un qui a dû mettre des jetons dans la caisse. Tu crois que je vois leurs comptes ?\nL'autre hésite, puis reprend :\n— Alors pourquoi tu m'en parles ?\n— Parce que tu m'as demandé ce qui se racontait. Je t'ai pas promis que ce serait intéressant.\nVous ne savez pas s'il s'agit d'une querelle ou d'une contribution.",
    "underworld073.contractRevealed": "La personne ne répond pas tout de suite.\n— Cette dispute, ça date. C'était avec quelqu'un du réseau.\nVous demandez si l'affaire avait été réglée.\n— Il m'a dit qu'on en resterait là. Voilà ce qu'il m'a dit. Moi, je l'ai cru.\nElle cherche un instant à continuer, puis renonce. Vous avez entendu une ancienne querelle et une promesse peut-être trahie. Cela donne une raison personnelle possible au contrat, pas une preuve de ce qui a été décidé par le parrain.",
    "underworld073.contractUnclear": "La personne regarde vos mains avant de répondre.\n— Si je parle, tu diras que je cherche des excuses. Si je me tais, tu vas dire que je cache quelque chose.\n— Je voudrais savoir ce qui s'est passé.\n— Et moi je voudrais savoir ce que tu feras de ma réponse.\nVous revenez à la question. Elle ne vous donne rien que vous puissiez vérifier, ni sur l'accusation ni sur le contrat. La conversation s'arrête là.",
    "underworld073.leaderOverview": "Caisse du réseau : {treasury} jetons. Bras droit : {deputy}. Opérations connues : {operations}. Les ordres pèsent sur les habitants et sur la loyauté des membres.",
    "underworld073.memberOverview": "Soutien approximatif du réseau : {support}. Fonds commun : {treasury} jetons. Les autres membres ont leurs propres intérêts.",
    "underworld073.resign": "Quitter volontairement le réseau (irréversible)",
    "underworld073.order.relief": "Faire aider un foyer aux frais du réseau",
    "underworld073.order.collect": "Envoyer quelqu’un recouvrer une dette",
    "underworld073.order.bribe": "Payer un intermédiaire du Conseil",
    "underworld073.order.peace": "Apaiser la rivalité au sein du gang",
    "underworld073.order.deputy": "Changer de bras droit",
    "underworld073.shieldActive": "Les proches du réseau restent protégés des nouvelles Listes des Brûleurs jusqu’au jour {day}.",
    "underworld073.shieldExpired": "Sans arrangement actif, les Brûleurs peuvent à nouveau sélectionner les proches du réseau.",
    "underworld073.askAid": "Lui offrir une aide au nom du réseau",
    "underworld073.protectionGranted": "Vous remettez quatre jetons de la caisse du réseau à la personne.\n— Quatre ?\nVous confirmez.\n— Et je dois dire merci à qui, au juste ? À toi ? À ceux qui tiennent cette caisse ?\nVous expliquez que l'aide vient du réseau.\n— Bon. Je vais les prendre. Mais j'aimerais bien savoir comment on est censé se sentir, quand c'est toi qui viens donner de l'argent.\nLes quatre jetons changent de mains. Le foyer bénéficie de cette aide et de la protection du réseau.",
});
