# SOUPIR: The Bastion — v0.2.176 — Avant / Après (FR)

**Règle de cette passe :** reformuler des scènes existantes ; aucune histoire ajoutée, aucun vote ni conséquence promis sans effet de code.
Source intacte : v0.2.175.

## Convaincre un conseiller sans inventer de second interlocuteur

### `council.politics.lobby.exceptional`

**Avant :**

{name} interrompt l'entretien pour faire entrer un collègue. « Répète-lui ce que tu viens de me dire. » Vous reprenez. À la fin, les deux échangent un regard : vous n'êtes déjà plus la seule personne à défendre cette position.

**Après :**

{name} vous fait répéter un passage. Vous croyez avoir été peu clair ; la personne secoue la tête. « Non, j'ai compris. C'est justement pour ça que je te demande de recommencer. » Vous reprenez l'argument, et cette fois la personne le discute point par point au lieu de l'écarter. « Je n'avais pas regardé la question ainsi. Ne me fais pas dire que mon vote est acquis. Mais tu viens de me donner une vraie raison de reconsidérer ma position. » L'entretien a nettement déplacé son avis, sans engager personne d'autre.

### `council.politics.lobby.success`

**Avant :**

{name} vous écoute, les bras croisés. « Je pensais surtout à ce qu'on risquait de perdre. Vous avez raison, j'ai laissé de côté ce qu'on peut sauver. » Rien n'est encore voté, mais la position du conseiller a bougé.

**Après :**

{name} vous laisse terminer, puis revient sur votre premier argument. « Je ne suis pas d'accord avec tout. Ça, au moins, c'est clair. » Un silence. « Mais j'ai passé tellement de temps à regarder ce qu'on pouvait perdre que je n'ai pas vraiment écouté ce qu'on pourrait éviter. » Vous lui demandez ce que cela change. « Ma façon d'y réfléchir. Pour le vote, on verra. » Vous n'avez pas obtenu de promesse, mais son avis a bougé.

### `council.politics.lobby.partial`

**Avant :**

{name} vous pose trois questions et n'aime que deux réponses. « La troisième, réfléchissez-y. » La discussion vous a ouvert une porte, pas obtenu un engagement.

**Après :**

{name} vous écoute jusqu'au bout. « Bon. Il y a une partie qui me parle. » Vous vous apprêtez à répondre, mais la personne lève la main. « Laisse-moi finir : il y a aussi une question à laquelle tu n'as pas répondu. » Vous essayez de préciser votre raisonnement. « Je vais y réfléchir. Ce n'est ni un oui ni un non. » L'échange a entrouvert la discussion, sans obtenir d'engagement.

### `council.politics.lobby.failure`

**Avant :**

{name} attend que vous ayez terminé. Puis la personne retourne une feuille sur la table. « Vous avez parlé de ce qui vous arrange. Le reste est écrit là. » La discussion s'arrête ; votre proposition n'a pas progressé.

**Après :**

{name} ne vous interrompt pas. Cela vous encourage jusqu'au moment où vous avez fini. « Voilà ? » demande le conseiller. Vous acquiescez. « Alors je vais te répondre franchement : ce qui te semble évident ne l'est pas pour moi. Tu as répété ta conclusion, pas répondu à mes objections. » Vous tentez de reprendre, mais le conseiller met fin à l'entretien. Sa position n'a pas changé.

### `council.politics.lobby.disaster`

**Avant :**

{name} se lève avant la fin. « Vous pouvez me convaincre. Vous ne pouvez pas me parler comme si mon vote vous appartenait. » La chaise reste de travers quand vous repartez. Vous avez renforcé l'opposition du conseiller.

**Après :**

{name} vous arrête au milieu d'une phrase. « Non. Là, ça suffit. » Vous demandez ce qui l'a contrarié. « Tu veux une réponse, mais tu ne me laisses pas la possibilité de ne pas être d'accord. À chaque objection, tu recommences comme si je n'avais rien dit. » Le malaise ne se dissipe pas. « Je vais réfléchir à cette proposition, oui. Et à cette conversation aussi. » Vous repartez avec un conseiller plus opposé qu'avant.

## Diplomatie : reponse ecrite, pas de rencontre imaginaire

### `council.diplomacy097.response`

**Avant :**

L'intermédiaire du réseau clandestin ôte ses gants mais les garde à la main. « Vous nous demandez nos routes, pas nos principes. Très bien. » Du côté du Conseil, une voix rectifie : « Un avis. Pas une voix dans cette salle. » « Je sais compter jusqu'à sept », répond l'intermédiaire. La discussion peut commencer.

**Après :**

Le réseau clandestin a accepté de répondre. Le message va droit au but : « Vous voulez savoir comment les choses circulent. Très bien. Mais ne faites pas semblant de croire qu'un renseignement, une livraison et un accord politique sont la même chose. » Vous pouvez demander des pistes d'approvisionnement, solliciter une aide matérielle si elle existe réellement, ou refuser l'échange. Le réseau ne dispose d'aucune voix au Conseil.

### `council.diplomacy097.refused`

**Avant :**

La réponse arrive sans signature : « Non. » Le greffier retourne le feuillet, cherchant la suite. Il n’y en a pas. Le réseau clandestin refuse de négocier.

**Après :**

La réponse du réseau tient en un mot : « Non. » Rien après. Vous pourriez chercher une nuance dans ce silence, mais le message ne vous en donne aucune. Le réseau refuse de négocier ; aucune aide ni aucun renseignement n'est convenu.

### `council.diplomacy097.agreement.information`

**Avant :**

L’intermédiaire a indiqué des voies d’approvisionnement possibles. Dans la colonne des biens reçus, le greffier trace un zéro. « Les chemins, ce n’est pas de la nourriture », dit-il. Aucune provision n’a été remise.

**Après :**

Le réseau a transmis des pistes d'approvisionnement possibles. « Ce sont des chemins, pas des sacs pleins », précise sa réponse. Au registre, la colonne des biens remis reste à zéro. Les renseignements peuvent peser dans la discussion du Conseil, mais personne n'a reçu de provisions à l'issue de cet échange.

### `council.diplomacy097.agreement.delivery`

**Avant :**

Des provisions parviennent effectivement à un habitant touché par la pénurie. L'intermédiaire attend que le paquet soit pris avant de dire : « Cette fois, personne n'a demandé d'où ça venait. » Puis il part. « On se reparlera. »

**Après :**

Une part des réserves du réseau est effectivement remise à une personne touchée par la pénurie. Une remise : ni une distribution générale ni une promesse pour demain. La personne a reçu quelque chose de réel ; c'est important. Le registre s'en tient à ce transfert. Il ne confond pas ce geste avec un accord politique ni avec la fin de la pénurie.

### `council.diplomacy097.agreement.decline`

**Avant :**

La proposition de l’intermédiaire a été refusée. Un espace entier du procès-verbal est laissé vide : celui où l’on aurait dû inscrire les conditions de l’accord.

**Après :**

Vous refusez la proposition. La réponse se résume à ce refus ; ni itinéraire communiqué ni provision remise dans le cadre de cet échange. Vous n'avez pas à justifier davantage votre décision, et le réseau n'a obtenu aucun engagement de votre part.

## Temoignages lors de la mise en cause pour corruption

### `council.leadership096.impeachment`

**Avant :**

Deux conseillers disent avoir refusé des tentatives de corruption. « On me demandera pourquoi je n'ai rien dit plus tôt », reconnaît l'un. « Alors dis-le maintenant », répond l'autre. Leurs dépositions sont enregistrées ; une audience aura lieu à partir du jour {day}.

**Après :**

Deux conseillers ont signalé des offres de corruption qu'ils disent avoir refusées. Dans l'une des dépositions, on lit : « Je pensais que refuser suffirait. Maintenant je comprends qu'on me demandera aussi pourquoi je me suis tu. » La seconde est plus brève : « Je n'ai pas à accepter qu'on essaie encore. » Les témoignages sont enregistrés, sans préjuger du vote. Une audience pourra se tenir à partir du jour {day}.
