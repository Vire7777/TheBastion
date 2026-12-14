"use strict";

/* French texts for 53k-npc-lived-reactions.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const lived240Copy = {
        fr: {
            "help.target.warm": "« Ce jour-là, vous m'avez laissé {amount} jetons. Je me souviens de votre main, pas d'un beau discours. Il faut encore tenir demain. »",
            "help.target.warm.alt1": "« Ces {amount} jetons m’ont permis de tenir. Je ne dis pas que tout va bien, mais je m’en souviens. »",
            "help.target.wary": "« Votre argent, ce jour-là... {amount} jetons. J'ai pris parce qu'il le fallait. Je n'ai pas signé pour vous appartenir. »",
            "help.target.wary.alt1": "« J’avais besoin de ces {amount} jetons à ce moment-là. Ça ne veut pas dire que je vous fais confiance. »",
            "help.target.hard": "« Vous m'avez donné {amount} jetons ce jour-là. N'attendez pas que je baisse les yeux quand vous entrez. »",
            "help.target.hard.alt1": "« Ces {amount} jetons, je ne les ai pas oubliés. Vous m’avez aidé, mais vous n’avez pas acheté ma voix. »",
            "help.actor.warm": "« Ce jour-là, vous êtes [[player|allé|allée]] aider quelqu'un que je tenais sous pression. Mes comptes n'ont pas disparu pour autant. »",
            "help.actor.wary": "« J’ai entendu parler de votre aide. Gardez votre monnaie si vous pensez pouvoir me dicter ma conduite. »",
            "help.actor.hard": "« Vous avez pris parti ce jour-là. Je connais les noms de ceux qui se mêlent de mes affaires. »",
            "redeem.target": "« Vous avez payé à ma place ce jour-là. Une dette change de mains plus vite qu'elle ne s'efface de la tête. »",
            "redeem.actor": "« Ce jour-là, vous avez réglé une dette qui ne vous appartenait pas. Rien n'est gratuit ici. »",
            "mediate.mended": "« Ce jour-là, nous nous sommes assis à la même table. On a cessé de se jeter les comptes au visage, au moins pour cette fois. »",
            "mediate.failed": "« Ce jour-là, vous avez voulu nous faire parler. On s'est levés sans rien régler. »",
            "report.target": "« Votre plainte a été retenue ce jour-là. Le registre l'indique. Je regarde quand même qui tient le registre. »",
            "report.actor.upheld": "« Le Conseil m’a [[speaker|sanctionné|sanctionnée]] après votre plainte. Vous croyez que les gens cessent de se souvenir pour ça ? »",
            "report.actor.innocent": "« Votre plainte m’a valu une sanction. Une signature leur a suffi ; personne n’a demandé ma version. »",
            "confront.ended": "« Vous m'avez [[speaker|affronté|affrontée]] ce jour-là. J'ai reculé. Ce n'est pas devenu une amitié. »",
            "confront.unresolved": "« Ce jour-là, vous avez voulu me faire plier. Je n'ai rien promis. »",
            "pressure.paid": "« Je vous ai payé pour votre silence ce jour-là. Vous aviez compris ce que coûte une menace. »",
            "pressure.refused": "« Ce jour-là, vous avez voulu quelque chose de moi. Vous êtes [[player|reparti|repartie]] sans ma parole. »",
            "memory.gift": "« Ce jour-là, vous avez été correct avec moi. Je ne vous l'ai peut-être pas dit sur le moment. Alors voilà : merci. »",
            "memory.gift.alt1": "« Ce jour-là, votre geste m'a surpris. Je cherche toujours ce que vous attendiez en retour. Rien ? Vous voyez, j'ai du mal avec cette réponse. »",
            "memory.insult": "« Vous m'avez [[speaker|humilié|humiliée]] ce jour-là. Et maintenant, on parle de quoi ? Du repas ? Je sais pas faire comme si de rien n'était. »",
            "memory.insult.alt1": "« Ce jour-là, j'ai très bien entendu. Vous pouvez me dire que ce n'était pas ce que vous vouliez dire. C'est quand même ce que vous avez dit. »",
            "memory.threat": "« Depuis que vous m'avez [[speaker|menacé|menacée]], ce jour-là, je regarde les sorties avant de vous répondre. Oui, encore maintenant. Vous trouvez ça ridicule ? »",
            "memory.defiance": "« Ce jour-là, je vous ai vu tenir tête. Franchement, je pensais que vous alliez céder. C'était du courage, ou vous étiez juste trop en colère ? »",
            "memory.betrayal": "« Je repense à ce jour-là. Vous, vous êtes peut-être passé à autre chose. Moi, pas encore. »",
            "child.gift": "« Je me souviens de ce jour-là. J'ai gardé ce que vous m'avez donné. »",
            "child.insult": "« Ce jour-là, vous vous êtes [[player|moqué|moquée]] de moi. Je l'entends encore. »",
            "child.threat": "« Je sais ce que vous avez fait ce jour-là. Je ne m’approche plus de vous. »",
            "child.defiance": "« Ce jour-là, je vous ai tenu tête. Je peux recommencer. »",
            "child.betrayal": "« Depuis cette affaire, je cache mes affaires quand vous êtes là. »",
            "bio.food.warm": "« Je me plains de cette pâtée, et je finis mon bol jusqu'au fond. Pas très convaincant, hein ? »",
            "bio.food.wary": "« Le mot « partage », ça me plaît. J'aimerais juste savoir qui tient la louche. »",
            "bio.food.hard": "« Vous me parlerez de générosité après le repas. Là, je risque d'être franchement désagréable. »",
            "bio.food.family": "« Quand il faut penser aux siens, on recompte. Même quand on sait compter. Surtout quand on sait compter. »",
            "bio.rank.warm": "« J'aimerais bien qu'on parle du travail sans que quelqu'un se demande aussitôt qui va payer. Oui, je sais. Moi aussi, je me le demande. »",
            "bio.rank.wary": "« On vous demande de comprendre les difficultés du service. Pour les vôtres, il faut revenir plus tard. Vous avez remarqué ? »",
            "bio.rank.hard": "« Qu'on me donne un ordre clair. Pas un sourire aujourd'hui et un reproche demain parce que j'aurais dû deviner. »",
            "bio.care.warm": "« Je voudrais savoir quoi dire quand quelqu'un va mal. Un truc utile. Pas « ça va aller » alors que j'en sais rien. »",
            "bio.care.wary": "« On me dit de ne pas m'inquiéter trop vite. D'accord. Alors à quel moment j'ai le droit ? »",
            "bio.care.hard": "« « Reposez-vous. » C'est facile à prescrire. Il faut encore avoir où le faire, et de quoi manger après. »",
            "bio.debt.warm": "« Je préfère qu'on me dise franchement ce qu'on me reproche. Les comptes où il n'y a rien d'écrit, je ne sais pas les solder. »",
            "bio.debt.wary": "« « On s'arrangera. » Je déteste cette phrase. Arrangeons-nous maintenant, pendant qu'on arrive encore à se parler. »",
            "bio.debt.hard": "« Une somme, une date. Je peux discuter de ça. « Tu me dois bien quelque chose », non. Je ne signe pas un papier vide. »",
            "bio.survive.warm": "« On est encore là à discuter. Je sais, c'est pas un grand projet. Pour le moment, ça me convient. »",
            "bio.survive.wary": "« J'aimerais bien pouvoir m'ennuyer sans chercher ce que j'ai oublié de craindre. Vous y arrivez, vous ? »",
            "bio.survive.hard": "« Ne me demandez pas d'avoir confiance dans tout le monde. Une personne à la fois. C'est déjà du travail. »",
            "bio.food.warm.alt1": "« Le jour où quelqu'un trouve comment donner du goût à ça, je l'applaudis. Même si je ne l'aime pas. »",
            "bio.food.wary.alt1": "« Vous pouvez me raconter ce que vous voulez. Si vous regardez mon bol en parlant, j'écoute moins bien. »",
            "bio.food.hard.alt1": "« Si on pouvait manger les bonnes intentions, je serais beaucoup plus aimable. »",
            "bio.food.family.alt1": "« Pour les miens, je fais des calculs que je ne ferais pas pour moi. Pas toujours de beaux calculs. »",
            "bio.rank.warm.alt1": "« J'aime bien quand on m'explique avant de hurler. Ça fait gagner du temps. Et de la voix. »",
            "bio.rank.wary.alt1": "« J'écoute les consignes. Et ce qu'on se garde bien d'écrire, je l'écoute deux fois. »",
            "bio.rank.hard.alt1": "« Qu'on me dise que je travaille mal, s'il le faut. Mais qu'on me montre où. Je ne corrige pas une grimace. »",
            "bio.care.warm.alt1": "« Je veux aider, puis j'ai peur de gêner. Alors je demande. Ça paraît bête, mais je n'y pense pas toujours. »",
            "bio.care.wary.alt1": "« Une bonne nuit, c'est une bonne nuit. Laissez-moi en profiter sans qu'on me demande si c'est fini pour de bon. »",
            "bio.care.hard.alt1": "« Quand on souffre, on n'a pas toujours envie d'être courageux. On a envie que ça s'arrête. »",
            "bio.debt.warm.alt1": "« J'essaie de ne pas parler d'argent tout le temps. Pardon. On y revient vite, hein ? »",
            "bio.debt.wary.alt1": "« Qui note vos dettes finit par noter vos absences. »",
            "bio.debt.hard.alt1": "« Un compte soldé, ça vaut un reçu. Pas obligatoirement une amitié. »",
            "bio.survive.warm.alt1": "« Je remets des choses à demain, moi aussi. Ça m'énerve qu'on me le reproche. Ça m'énerve encore plus quand on a raison. »",
            "bio.survive.wary.alt1": "« Je dors d’une oreille. Le Bourdon ne dort pas. »",
            "bio.survive.hard.alt1": "« Je ne demande pas qu'on m'aime. Qu'on me laisse un peu tranquille, ce serait déjà bien. »",
            "chronicle.title": "Paroles entendues auprès de {name}",
            "chronicle.account": "Ce jour-là, cette personne avait vécu une affaire sur laquelle elle est revenue devant moi : {speech} Ce sont ses paroles, pas une preuve."
        }
    };
    for (const [lang, copy] of Object.entries(lived240Copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(copy)) setup.translations[lang][`npc.lived.${key}`] = value;
    }

}
