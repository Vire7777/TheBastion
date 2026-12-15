"use strict";
/* v071: localized persistent underworld dilemmas. */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
  "underworld071.member.mark": "Membre reconnu du r\u00e9seau",
  "underworld071.contact.askBar": "Demander \u00e0 {name} de vous pr\u00e9senter au chef",
  "underworld071.contact.ask": "Demander \u00e0 \u00eatre pr\u00e9sent\u00e9 au parrain",
  "underworld071.contact.notHere": "Il faut trouver un membre du r\u00e9seau dans le bar, et lui parler ici.",
  "underworld071.contact.refused": "{name} ne laisse pas votre question aller jusqu'au bout. « Tu demandes un nom. Moi, je devrai encore vivre ici demain. » La personne rapproche son verre d'elle et se tourne vers la salle. Vous n'obtenez pas de présentation.",
  "underworld071.contact.revealed": "{name} vous observe un moment. « Demain, demande {boss}. » La personne se penche un peu. « Et si on te demande qui t'a donné ce nom, tu diras que tu l'as entendu au comptoir. J'ai déjà assez d'ennuis. »",
  "underworld071.contact.already": "Vous avez d\u00e9j\u00e0 une pr\u00e9sentation aupr\u00e8s du chef.",
  "underworld071.contact.success": "{name} a accept\u00e9 de vous pr\u00e9senter \u00e0 {boss}. Pas avant demain.",
  "underworld071.contact.tryAgain": "{name} refuse de vous introduire. Un autre soir, peut-\u00eatre.",
  "underworld071.gossip.ask": "\u00c9couter discr\u00e8tement les ragots sur les proches du chef (30 min)",
  "underworld071.gossip.found": "Deux clients parlent d'[[fav|un proche|une proche]] du parrain. « {name} », murmure l'un. « Il paraît qu'[[boss|il|elle]] veille particulièrement sur [[fav|lui|elle]]. » « Ou qu'[[boss|il|elle]] veut qu'on le croie », répond l'autre. Quand vous tournez la tête, ils se mettent à parler de leurs verres. Vous avez entendu le nom ; le reste n'est qu'une rumeur.",
  "underworld071.gossip.missed": "« [[fav|Le protégé|La protégée]] du parrain, tu crois qu'[[fav|il|elle]]... » Un verre heurte brusquement la table. « Je te dis que ça ne nous regarde pas. » La conversation repart sur les dés, trop fort et trop vite. Vous n'obtenez aucun nom.",
  "underworld071.choice.inquire": "V\u00e9rifier avec persuasion si la personne peut payer",
  "underworld071.choice.gentle": "Demander calmement le versement sans violence",
  "underworld071.choice.goods": "Prendre une ration ou une eau en guise de paiement personnel",
  "underworld071.choice.labor": "Exiger qu'elle nettoie l'arrière-salle du bar sans rémunération",
  "underworld071.choice.strike": "Frapper pour tenter d\u2019obtenir l\u2019argent",
  "underworld071.inquiry.unclear": "Vous reformulez votre question pour la troisième fois. — Mais qu'est-ce que tu veux que je te dise ? répond la personne. Que je peux payer ? Je t'ai dit que non. — Je demande si tu me dis toute la vérité. — Et moi je te demande comment je suis censé te le prouver. Vous partez avec ce refus et vos soupçons. Vous ne savez toujours pas si de l'argent a été caché.",
  "underworld071.inquiry.hiding": "La personne répond trop vite. « Non, vraiment, il n'y a rien. » Puis un regard part vers une latte du plancher. Ce qui est caché là peut payer la dette ; vous ne savez pas ce que ce foyer devra sacrifier ensuite.",
  "underworld071.inquiry.canPay": "La personne finit par reconnaître que l'argent existe. « Oui, je peux réunir la somme. Mais après ? » La question reste entre vous. On peut payer le réseau et manquer du reste.",
  "underworld071.inquiry.short": "La personne sort le contenu de ses poches, puis ouvre une boîte vide. « Tu veux compter les boutons aussi ? » demande-t-elle. Vous le faites presque malgré vous. Même en additionnant le peu qui reste, la somme exigée n'y est pas.",
  "underworld071.gentle.refused": "Vous réclamez la somme sans hausser la voix. — Merci de ne pas crier, répond la personne. C'est déjà ça. Elle attend que vous poursuiviez, puis secoue la tête. — Mais ça ne change pas ce que tu demandes. Je ne peux pas te donner cette somme comme ça. Vous n'obtenez aucun paiement, malgré votre ton calme.",
  "underworld071.gentle.paid": "{name} rassemble {amount} jetons sur le bord de la table. « Tu peux dire à ton chef que je les ai donnés sans histoire. » « Sans histoire, tu entends ? Mais ne prends pas ça pour une invitation à revenir. » Vous repartez avec l'argent, obtenu sans coups.",
  "underworld071.goods.empty": "Il n\u2019y a plus aucune ration ni r\u00e9serve d\u2019eau \u00e0 prendre.",
  "underworld071.goods.food": "Vous prenez une ration sur l'étagère. « Celle-là, je l'avais mise de côté », dit la personne, sans essayer de vous l'arracher. Vous l'emportez pour vous. Le chef, lui, attend toujours le paiement en jetons.",
  "underworld071.goods.water": "Vous prenez une mesure d'eau dans la réserve. « Ne renverse pas, au moins », souffle la personne que vous laissez derrière vous. La demande est si ordinaire qu'elle vous accompagne jusqu'à la porte. Vous gardez cette eau pour vous ; le chef n'a toujours pas reçu ses jetons.",
  "underworld071.labor.already": "Cette personne vous doit d\u00e9j\u00e0 une corv\u00e9e forc\u00e9e. En rajouter ne la fera pas travailler plus vite.",
  "underworld071.labor.forced": "Vous lui ordonnez de venir nettoyer gratuitement l'arrière-salle du bar. — Et on déduit combien de ma dette ? demande la personne. Vous lui expliquez que la somme reste entière. — Ah. Donc c'est pas pour rembourser. La personne cherche encore une objection, regarde vos mains et renonce. — Très bien. Je viendrai. Elle vous doit désormais cette corvée imposée ; le chef réclame toujours ses jetons.",
  "underworld071.strike.resisted": "Vous portez le premier coup, mais la personne se dégage et crie. « Hé ! » lance quelqu'un derrière un volet. « Vous n'avez pas fini ? » D'autres fenêtres s'ouvrent. Vous repartez sans obtenir les jetons.",
  "underworld071.strike.other": "Après les coups, la personne vous tend {amount} jetons. « Il n'y a pas plus », dit une voix qui tremble. Vous prenez l'argent. Personne ne vous demande si vous reviendrez.",
  "underworld071.strike.beloved": "{name} s'effondre sous vos coups. Quelqu'un veut s'approcher, mais un autre le retient : « Attends. Tu sais à qui le parrain tient. » Avant la nuit, l'affaire lui est rapportée. Vous êtes [[player|chassé|chassée]] du réseau ; ses hommes vont vous retrouver.",
  "underworld071.boss.grateful": "Le chef relit le rapport au moment où apparaît le nom de sa proche. — Tu n'as rien pris ? Vous confirmez. — Et tu n'as pas cherché à lui faire changer d'avis ? Vous expliquez ce qui s'est passé. Il hoche la tête, une fois. — Bon. Tu as bien fait. J'aurais préféré ne jamais voir ce nom dans une affaire de recouvrement. Il referme le registre et vous remercie sans vous en dire davantage.",
  "underworld071.bar.banned": "Le portier vous reconnaît avant que vous arriviez à sa hauteur. « Ne commence pas », souffle-t-il. « J'ai entendu ce qui s'est passé. » Il ferme la porte sur les conversations du bar. Ni le bar ni le réseau ne vous accueilleront.",
  "underworld071.revenge.street": "Des hommes du parrain vous attendent : leur faire face",
  "underworld071.revenge.title": "Des hommes du parrain",
  "underworld071.revenge.intro": "Trois hommes vous attendent près du mur. Le plus jeune vous regarde, puis détourne les yeux. « Fais ce qu'on t'a dit », murmure l'aîné. « Moi, je veux pas que ça traîne. » Ils vous barrent le passage : le parrain n'a pas pardonné.",
  "underworld071.revenge.pay": "Leur donner de l\u2019argent pour gagner un peu de temps",
  "underworld071.revenge.flee": "Essayer de leur \u00e9chapper par la ruse et la vitesse",
  "underworld071.revenge.fight": "Tenter de les repousser",
  "underworld071.revenge.endure": "C\u00e9der et subir leur punition",
  "underworld071.revenge.paid": "Vous donnez {money} jetons aux hommes du parrain. Le plus jeune les compte. « C'est bon, on s'en va ? » L'aîné referme sa main sur l'argent. « Pour ce soir. » Ils vous laissent passer, mais la poursuite n'est pas terminée.",
  "underworld071.revenge.maimed": "Quand vous tombez, l'un des hommes lève encore le bras. — Arrête, dit le plus jeune. Tu vois bien que c'est fini. — C'est pas toi qui décides quand c'est fini. Pourtant le coup suivant ne vient pas. Ils s'éloignent en discutant déjà d'autre chose. Vous restez vivant, avec une blessure qui vous laissera des séquelles. La punition n'efface pas la rancune du parrain.",
  "underworld071.revenge.escaped": "Vous réussissez à leur échapper. Derrière vous, l'un des hommes crie de prendre l'autre passage. Un second répond qu'il ne vous voit plus. Cette fois, vous êtes hors de portée ; le parrain, lui, n'a pas abandonné la chasse.",
  "underworld071.pardon.ask": "Lui demander pardon et proposer de r\u00e9parer le tort caus\u00e9",
  "underworld071.pardon.tooSoon": "Elle vous laisse parler, puis regarde par-dessus votre épaule. « Tu viens demander pardon parce que tes nuits sont devenues mauvaises. Les miennes l'étaient déjà. » Elle s'éloigne. Pour l'instant, elle refuse toute démarche de pardon.",
  "underworld071.pardon.needMoney": "Vous ne pouvez pas lui restituer les {money} jetons n\u00e9cessaires.",
  "underworld071.pardon.refused": "« Vous voulez que je dise que c'est oublié ? » Elle secoue la tête. « Vous, vous cherchez à sortir de cette histoire. Moi, je suis encore dedans. » Elle refuse de faire rappeler les hommes du parrain.",
  "underworld071.pardon.accepted": "Elle compte les {money} jetons une première fois, puis les écarte sans les ranger. — Je vais faire rappeler les hommes, dit-elle. Vous essayez de la remercier. — Non. Écoute-moi. Je ne te rends pas service. Je veux juste qu'on arrête de venir me parler de ce que tu m'as fait. Elle prend enfin l'argent. La traque cesse, mais elle ne vous pardonne pas tout, et le bar comme le réseau vous restent définitivement interdits.",
  "underworld071.track.search": "Chercher discr\u00e8tement une occasion d\u2019approcher le parrain",
  "underworld071.track.attack": "Tenter de tuer le parrain lors de cette rencontre",
  "underworld071.track.found": "Vous repérez le parrain dans la salle de jeu. Il s'arrête devant une table, écoute un joueur se plaindre et lui répond quelque chose que vous n'entendez pas. L'homme rit trop vite, comme s'il attendait la permission. Vous réussissez à observer le parrain sans attirer son attention. Il est bien ici, en personne, et vous avez une occasion de l'approcher ce soir.",
  "underworld071.track.outOfSight": "Vous avez suivi la piste jusqu’ici, mais le chef n’y est pas en personne. Impossible de l’atteindre d’où vous êtes.",
  "underworld071.track.missed": "Vous avez bien aperçu le parrain dans la salle, mais chaque fois que vous essayez de réduire la distance, quelqu'un s'interpose ou un mouvement de foule vous masque. Vous changez de place trop souvent. Une personne vous dévisage ; impossible de savoir ce qu'elle a remarqué. Vous n'avez pas trouvé de façon discrète de l'approcher aujourd'hui.",
  "underworld071.track.failed": "Vous n'atteignez pas le parrain. Un de ses hommes vous coupe la route ; un autre crie son nom pour qu'il s'éloigne. Vous réussissez à fuir, [[player|grièvement blessé|grièvement blessée]]. Ils savent désormais que vous avez tenté de le tuer et reprennent la chasse.",
  "underworld071.track.killed": "Le parrain ne se relève plus. Un de ses hommes cherche quelqu'un à qui donner un ordre ; personne ne répond tout de suite. La traque menée en son nom s'arrête avec lui. Ceux qui lui étaient fidèles, en revanche, vous ont vu et n'oublieront pas."
});

// v0.2.134: earned Upper District entry during an exile pursuit.
setup.translations.fr["underworld134.gate.action"] = "Tenter de pénétrer discrètement dans les Hauts Quartiers";
setup.translations.fr["underworld134.gate.success"] = "Vous franchissez le poste de contrôle. Votre accès reste provisoire.";
setup.translations.fr["underworld134.gate.failure"] = "Les gardes vous repoussent. Vous devrez attendre une autre journée.";

Object.assign(setup.translations.fr, {
  "underworld071.track.scheduleRumour": "Deux habitués parlent des passages du parrain au Registre de cuivre, entre 19 h et 22 h. Il ne vient pas tous les soirs.",
  "underworld071.track.scheduleKnown": "À force de recouper les habitudes, vous avez repéré son prochain passage probable : le {date}, entre 19 h et 22 h. Ce n’est pas une garantie de sa présence."
});
