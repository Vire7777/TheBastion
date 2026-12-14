"use strict";

/* French texts for 38-public-social.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const public244Texts={
      "fr": {
        "title": "Une tension dans le quartier",
        "quarrel": "Sur la place, {actor} et {target} discutent si fort que les gens doivent contourner leur dispute pour passer.\n\n— Tu vas me laisser finir une phrase, oui ?\n— Quand tu diras quelque chose de nouveau.\n\nUn voisin essaie de leur rappeler que d'autres veulent circuler. Les deux lui répondent « une minute » exactement en même temps. Plusieurs badauds prétendent savoir ce qui s'est passé auparavant, mais leurs versions ne coïncident pas. Les intéressés, eux, semblent surtout furieux d'être contredits devant tout le monde.",
        "theftConfrontation": "Au milieu du passage, {actor} réclame des comptes à {target} au sujet d'une ration disparue.\n\n— Tu étais là quand je l'ai posée.\n— J'étais là aussi quand tu l'as cherchée, ça ne fait pas de moi un voleur.\n\nUne femme avec un panier s'arrête :\n— Vous bloquez toute la rue pour une ration ?\n— Pour savoir où elle est passée !\n\nPersonne ne montre la moindre preuve. Vous n'avez pas assisté au vol — s'il y en a eu un. Mais les deux parlent déjà comme si céder devant les témoins était devenu impossible.",
        "rankChallenge": "{actor} s'arrête devant {target}, assez près pour forcer l'autre à lever la tête.\n\n— Tu me parles comme si j’étais obligé de baisser la tête. On est obligés d’en faire un spectacle ?\n— Et là, qu'est-ce que tu fais ?\n\nUn rire échappe à quelqu'un dans la foule. Il s'arrête vite. La personne qui a protesté regarde autour de soi, puis revient à son interlocuteur.\n\n— Je te demande juste de me parler autrement.\n— Alors demande-le autrement.\n\nLes gens attendent. Aucun des deux ne veut être le premier à baisser la voix.",
        "watch": "Regarder sans intervenir",
        "sideA": "Prendre le parti de {name}",
        "sideB": "Prendre le parti de {name}",
        "mediate": "Essayer de les calmer",
        "leave": "Passer son chemin",
        "departed": "Quand vous arrivez, la discussion est terminée. Vous poursuivez votre chemin.",
        "result": {
          "watch": "Vous restez à quelques pas. Une personne vous demande à voix basse de quel côté vous êtes ; vous répondez que vous regardez. Elle hausse les épaules et retourne écouter. La dispute continue sans votre aide.",
          "sideA": "Vous prenez parti devant tout le monde. La personne que vous soutenez en profite aussitôt pour reprendre son argument, un peu plus fort. En face, on vous lance : « Ah, maintenant vous êtes deux. Ça prouve quoi ? » Vous avez gagné un allié dans la discussion, et contrarié l'autre.",
          "sideB": "Vous donnez raison à l'autre partie. Elle n'a pas le temps de vous remercier : on vous demande déjà pourquoi vous vous en mêlez. La conversation compte désormais trois voix, et aucune ne semble vouloir écouter les deux autres.",
          "mediate": "Vous essayez de leur faire reprendre la discussion un à un. Ils vous regardent comme si vous veniez de proposer un travail supplémentaire. Il reste à voir s'ils acceptent de vous écouter.",
          "mediationAccepted": "Vous les faites parler chacun leur tour. Au troisième échange, l'un reconnaît enfin avoir mal entendu une phrase. L'autre n'en profite pas pour se moquer ; c'est presque plus surprenant. Ils se séparent sans accord, mais cessent de s'invectiver devant les passants.",
          "mediationRejected": "— Tu étais là, toi ? demande l'un.\n— Laisse tomber, répond l'autre. Même lui ne sait pas.\n\nVous essayez une dernière fois. Ils vous écartent et reprennent leur dispute, avec cette fois un grief supplémentaire : votre intervention.",
          "leave": "Vous poursuivez votre chemin. Derrière vous, quelqu'un réclame qu'on lui laisse passer son panier. La querelle ne s'interrompt même pas pour lui répondre."
        }
      }
    };
    for (const [lang, group] of Object.entries(public244Texts)) {
        for (const [key,value] of Object.entries(group)) {
            if (key==="result") for(const [suffix,line] of Object.entries(value))
                setup.translations[lang][`story244.public.result.${suffix}`]=line;
            else setup.translations[lang][`story244.public.${key==='quarrel'||key==='theftConfrontation'||key==='rankChallenge'?'scene.':''}${key}`]=value;
        }
    }

}
