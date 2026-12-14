"use strict";

/* French texts for 59-youth-lives.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const COPY = {
        fr: {
            ask: "Lui demander comment ça se passe avec les autres jeunes",
            noNews: "« Sur les autres ? Rien de neuf aujourd'hui. Ou rien pour vous. »",
            "none.0": "« On fait nos corvées, on rentre. Y a pas grand-chose à raconter. »",
            "none.1": "« Il y a des jours où on reste chacun de son côté. Aujourd'hui, je préfère ça. »",
            "none.2": "« On se retrouve entre nous, des fois. C'est à nous, ça. »",
            "account.begin.sharedWork.actor": "« {when}, {other} n'en voyait pas le bout, alors j'ai pris la moitié des corvées. À deux, c'est allé vite. »",
            "account.begin.sharedWork.target": "« {when}, j'étais à la traîne. {other} m'a donné un coup de main sans que je demande. Ça, je l'oublie pas. »",
            "account.begin.welcome.actor": "« {when}, j'ai fait une place à {other}, qui venait d'arriver. Les autres ont fait la tête. Tant pis. »",
            "account.begin.welcome.target": "« Je venais d'arriver, je connaissais personne. {when}, {other} m'a fait une place sur le banc. C'est bête, mais ça compte. »",
            "account.begin.blame.actor": "« {when}, une corvée a mal tourné et j'ai dit que c'était la faute de {other}. Je sais ce que j'ai dit, pas la peine de me le répéter. »",
            "account.begin.blame.target": "« {when}, {other} a dit à tout le monde que j'avais bâclé la corvée. C'est pas vrai. Mais bon, c'est toujours {other} qu'on écoute. »",
            "account.begin.exclude.actor": "« {when}, j'ai dit non quand {other} a voulu entrer dans notre groupe de corvée. On était déjà assez. Enfin, c'est ce que j'ai dit. »",
            "account.begin.exclude.target": "« Je venais d'arriver, c'était {whenLower}. {other} m'a fait comprendre que le groupe était complet. Pour moi, en tout cas. »",
            "account.outcome.returnedHelp.actor": "« J'avais aidé {other} une fois. Depuis, ça marche dans les deux sens : un jour c'est moi, un jour c'est l'autre. »",
            "account.outcome.returnedHelp.target": "« Depuis cette première corvée, {other} et moi, on fait équipe. On râle moins quand on est deux. »",
            "account.outcome.reconcile.actor": "« Avec {other}, j'avais mal agi. On se reparle, maintenant. Pas beaucoup, mais quand même. »",
            "account.outcome.reconcile.target": "« Après le coup que {other} m'a fait, je pensais plus jamais lui adresser la parole. Et puis on se reparle. Allez comprendre. »",
            "account.outcome.resisted.actor": "« {other} m'a tenu tête. Je m'y attendais pas. Je m'en souviens encore. »",
            "account.outcome.resisted.target": "« Après cette histoire avec {other}, j'ai arrêté de baisser la tête. Ça surprend du monde. »",
            "account.outcome.worsened.actor": "« Avec {other}, c'est pire qu'avant. Je surveille mes affaires quand on est dans la même pièce. »",
            "account.outcome.worsened.target": "« Depuis cette histoire, {other} et moi, on ne se dit même plus bonjour. »",
            "account.taken.actor": "« Les Brûleurs ont emmené {other}. On avait notre histoire à nous. Personne d'autre ne la connaît vraiment. »",
            "account.taken.target": "« Les Brûleurs ont emmené {other}. Et moi, je repasse dans ma tête ce qui s'est passé entre nous, comme si ça pouvait encore changer. »",
            "rumour.blame": "On raconte qu'aux corvées, {actor} aurait mis une bourde sur le dos de {target}.",
            "rumour.exclude": "On murmure que {actor} aurait écarté {target} du groupe de corvée.",
            "account.heard": "Témoignage d'un jeune habitant",
            "choice.support": "Lui proposer votre soutien pour la prochaine corvée",
            "choice.leaveAlone": "Ne pas intervenir",
            "decision.support": "« Merci. Ça changera peut-être rien. Mais au moins, quelqu'un a pris le temps d'écouter. »",
            "decision.leaveAlone": "« Je vais me débrouiller. »",
            unavailable: "« C'est trop tard pour en parler comme ça. »"
        }
    };
    for (const [lang, strings] of Object.entries(COPY))
        for (const [key, value] of Object.entries(strings)) setup.translations[lang][`youth209.${key}`] = value;
}

{
    const driftCopy = {
        fr: ["« J'avais donné un coup de main à {other}, une fois. Après, chacun est reparti de son côté. Rien de grave. »",
            "« {other} m'avait tendu la main. Et puis on a arrêté de se voir. Sans dispute, sans raison. C'est comme ça. »"]
    };
    for (const [lang, lines] of Object.entries(driftCopy)) {
        setup.translations[lang]["youth209.account.outcome.drifted.actor"] = lines[0];
        setup.translations[lang]["youth209.account.outcome.drifted.target"] = lines[1];
    }
}

{
    const aftershockCopy = {
        fr: {
            "bond.actor": "« Je cherche encore {other} du regard quand je sors des corvées. Je sais, les Brûleurs ont emmené {other}. On dirait que mes yeux ne sont pas au courant. »",
            "bond.target": "« {other} m'avait donné un coup de main. Depuis, quand quelqu'un d'autre propose, je me méfie. Ça n'a aucun sens, je sais. »",
            "conflict.actor": "« {other} et moi, on était fâchés. Je me disais qu'on aurait le temps de se parler. Les Brûleurs nous ont même pris ça. »",
            "conflict.target": "« Je lui en voulais, à {other}. Je ne sais pas si j'aurais pardonné. Maintenant je ne peux même plus décider. »"
        }
    };
    for (const [lang,copy] of Object.entries(aftershockCopy))
        for (const [key,line] of Object.entries(copy))
            setup.translations[lang][`youth209.account.aftershock.${key}`] = line.trim();
}
