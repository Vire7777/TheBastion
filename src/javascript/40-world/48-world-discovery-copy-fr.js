"use strict";

/* French texts for 48-world-discovery-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
  const copy={
    fr:{
      "hum.ask":"Tu as remarqué ? Le Bourdon s'est arrêté.",
      "hum.now":"Tu sens ce vide ? Le Bourdon ne vibre plus.",
      "hum.fear":"« Au début, j'ai cru que c'était mes oreilles. J'ai posé la main contre le mur. Rien. Quand le Bourdon est revenu, quel soulagement... mais s'il s'arrête encore ? Tu crois qu'il peut nous arriver quelque chose ? »",
      "hum.hope":"« Je vais te dire un truc un peu honteux : ça m'a fait du bien, ce silence. Au bout d'un moment, pourtant, je guettais le bruit. Et là, l'angoisse. Va comprendre. »",
      "hum.rational":"« Personne ne connaît la cause. Je refuse d'appeler ça une prophétie... mais il y a des gens qui disent l'avoir déjà vécu. Je ne sais pas quoi faire de ces histoires. »",
      "hum.ash":"« Chez les Témoins de la Cendre, on parle d'un avertissement. J'ai fait semblant de comprendre ce qu'ils voulaient dire. En réalité, j'avais surtout peur que ça ne recommence pas. »",
      "hum.listener":"« Chez les Écouteurs du Bourdon, on nous apprend à tendre l'oreille. Là, il n'y avait rien à entendre. Certains ont prié. Moi, j'ai attendu. C'est bête, hein ? »",
      "hum.circle":"« Le Cercle dit qu'il faut chercher un sens à ce silence. Peut-être. Mais à force de chercher des réponses, j'ai peur qu'on finisse par ne plus écouter les gens. »",
      "hum.flame":"« Quelqu'un de la Dernière Flamme a dit qu'on nous abandonnait. J'ai failli répondre que c'était absurde. Je n'ai rien dit. Sur le moment, ça me faisait trop peur. »",
      "hum.child":"« J'ai collé mon oreille au mur. J'entendais juste mon cœur. J'ai demandé si c'était pareil pour les autres... Tu crois qu'il va se taire encore ? »",
      "hum.follower":"« Je vais écouter ceux qui parlent du silence. On ne pense pas tous la même chose, tu sais. Moi, je voulais surtout pouvoir poser mes questions sans qu'on me dise de me taire. »",
      "report.specimen":"Le convoi a ramené un insecte inhabituel, conservé pour examen. Son identité n'est pas établie.",
      "report.map":"Le retour signale un vieux plan du dehors, conservé au dépôt pour examen.",
      "specimen.ask":"Qu'est devenu l'insecte ramen\u00e9 par l'exp\u00e9dition ?",
      "specimen.found":"« On a ramené un drôle d'insecte. Je l'ai gardé pour les éleveurs, mais je n'oserais pas dire ce que c'est. Tu aurais vu comme on s'est penchés dessus. »",
      "specimen.examined":"« Un éleveur l'a comparé aux descriptions des {term}. Ça se ressemble peut-être... sauf que sur le terrain, les choses sont toujours moins nettes que dans un livre. »",
      "specimen.catalogued":"« On a pris des notes, on les a comparées à celles sur les {term}. J'aurais aimé pouvoir lui donner un nom. Ce serait mentir de dire qu'on en sait assez. »",
      "specimen.lost":"« On ne l'a plus. Je sais, on aurait dû faire plus attention. Il reste nos notes. Ça te paraît peu ? À moi aussi. »",
      "map.ask":"Et ce plan d\u00e9couvert \u00e0 l'ext\u00e9rieur ?",
      "map.request":"Proposer de faire v\u00e9rifier le plan lors d'une exp\u00e9dition",
      "map.request.ok":"Un convoi de r\u00e9cup\u00e9ration d\u00e9j\u00e0 pr\u00e9vu emportera le plan. Il faudra attendre son retour : la route n'est pas encore confirm\u00e9e.",
      "map.request.wait":"Aucun convoi de récupération ne part pour l'instant. Le plan reste au dépôt en attendant.",
      "map.found":"« Dans ce qu'on a rapporté, il y avait un vieux plan. On dirait {site}. Ça m'a donné envie d'y croire, puis j'ai vu l'état du papier. »",
      "map.examined":"« On a comparé les marques. Elles pourraient mener à {site}, mais il manque un repère. Je ne voudrais pas envoyer quelqu'un dehors sur une supposition. »",
      "map.awaiting":"« Ils sont partis avec le plan. Dix minutes après, il m'est revenu une chose que j'aurais dû leur dire. Trop tard, évidemment. »",
      "map.confirmed":"« Ils ont retrouvé des traces de {site}. Pas de quoi y installer quelqu'un demain matin, mais au moins ce dessin ne sortait pas de nulle part. »",
      "map.ruined":"« Ils ont trouvé ce qui restait de {site}. Inutilisable. Je m'étais déjà imaginé ce qu'on pourrait y faire. Je ferais mieux d'attendre les comptes rendus. »",
      "map.unverified":"« Ils sont revenus sans rien confirmer. Peut-être que le plan est faux. Ou qu'ils ont manqué le bon endroit. Tu vois pourquoi je n'aime pas les certitudes ? »",
      "site.relay":"un ancien relais", "site.depot":"un d\u00e9p\u00f4t verrouill\u00e9", "site.pump":"une annexe de pompage",
      "belief.ask":"Que devient cette nouvelle interpr\u00e9tation du silence ?",
      "belief.whisper":"« {founder} dit que ce silence est {reading}. Je ne sais pas... J'ai écouté jusqu'au bout, ça sonnait sincère. Ça ne suffit pas à me convaincre. »",
      "belief.growing":"« Il y a maintenant {count} personnes autour de {founder}. Pour eux, ce silence est {reading}. Tu imagines ? Tout a commencé par une question. Les gens ont besoin de parler, je crois. »",
      "belief.circle":"« Ils sont {count} autour de {founder}. Certains continuent d'aller à leurs anciens offices. Ça agace tout le monde, mais moi j'aime bien qu'on n'ait pas à choisir tout de suite. »",
      "belief.faded":"« L'idée de {founder} s'est éteinte. Enfin, on n'en parle presque plus. Je me demande si ceux qui y croyaient ont changé d'avis, ou s'ils se taisent. »",
      "belief.critic":"« {founder} explique ce silence par {reading}. Je ne le crois pas. En même temps... je préférerais une mauvaise explication à aucune, certains soirs. »",
      "belief.reading.warning":"un avertissement", "belief.reading.promise":"un signe d'espoir", "belief.reading.test":"une épreuve",
      "unavailable":"Un haussement d'épaules. « Franchement, je ne sais plus ce qui est vrai dans cette histoire. »"
    }
  };
  for(const [lang,values] of Object.entries(copy)){
    const table=setup.translations[lang];
    for(const [key,value] of Object.entries(values))table[`world042.${key}`]=value;
  }
})();
