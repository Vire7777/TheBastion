"use strict";

/* Social Dialogue — FR. */

setup.SocialActions = setup.SocialActions || {};
setup.SocialActions.LINES = setup.SocialActions.LINES || {};

setup.SocialActions.LINES.fr = {
    giftToolWelcomed: [
        "« Tu as pensé à mon travail. » Le regard s’attarde sur l’outil, puis revient vers vous. « Ça compte plus que tu ne crois. Merci. »",
        "La main en éprouve le poids, l’équilibre, les prises. « Ah oui. Ça, je saurai quoi en faire. » Le sourire est franc.",
        "« On dirait que tu me connais mieux que certains de mes collègues. » L’outil disparaît dans une poche, avec un rire ravi.",
        "« Pour moi ? » Une seconde de surprise, puis l’outil est serré avec soin. « Je vais m’en servir. Et je n’oublierai pas qui me l’a donné. »",
        "Le cadeau est examiné jusqu’au moindre défaut. « Pas neuf, mais solide. C’est tout ce qu’il faut. » Un sourire, presque timide : « Merci. »"
    ],
    giftToolPuzzled: [
        "« Tu m’offres {gift} ? » Le regard passe de l’objet à votre visage. « C’est… inattendu. » L’outil est accepté avec une perplexité polie.",
        "L’outil tourne entre les mains. « Attends. Qu’est-ce que tu crois que je fais de mes journées ? » Le sourire finit par l’emporter ; le cadeau est gardé.",
        "Un long silence. « Je ne sais pas trop quoi en faire, mais… merci, je suppose. » L’outil est rangé sans enthousiasme.",
        "« Ça pourrait être utile. À quelqu’un d’autre, surtout. » Une pointe d’ironie, puis un haussement d’épaules : le cadeau est accepté.",
        "Les sourcils se haussent si haut que vous regrettez presque votre idée. « Bon. Je vais essayer de lui trouver un usage. »"
    ],
    giftToolRejected: [
        "« Tu me prends pour qui ? » L’outil vous est repoussé. « Garde ça. »",
        "Le cadeau est regardé comme une mauvaise plaisanterie. « Tu m’as déjà vu faire ce métier ? Non ? Alors pourquoi ça ? » Il reste dans vos mains.",
        "« Avec ça, je suis censé faire quoi ? » La voix se durcit. « Non. Je n’en veux pas. »",
        "« Merci, mais non. Je ne vais pas porter ça juste pour te faire plaisir. » La main refuse le cadeau.",
        "La mâchoire se crispe. « Si c’est une blague, elle ne me fait pas rire. » L’outil n’est pas accepté."
    ],
    giftToolWelcomed: [
        "« Tu as pensé à mon travail. » Le regard s’attarde sur l’outil, puis revient vers vous. « Ça compte plus que tu ne crois. Merci. »",
        "La main en éprouve le poids, l’équilibre, les prises. « Ah oui. Ça, je saurai quoi en faire. » Le sourire est franc.",
        "« On dirait que tu me connais mieux que certains de mes collègues. » L’outil disparaît dans une poche, avec un rire ravi.",
        "« Pour moi ? » Une seconde de surprise, puis l’outil est serré avec soin. « Je vais m’en servir. Et je n’oublierai pas qui me l’a donné. »",
        "Le cadeau est examiné jusqu’au moindre défaut. « Pas neuf, mais solide. C’est tout ce qu’il faut. » Un sourire, presque timide : « Merci. »"
    ],
    giftToolPuzzled: [
        "« Tu m’offres {gift} ? » Le regard passe de l’objet à votre visage. « C’est… inattendu. » L’outil est accepté avec une perplexité polie.",
        "L’outil tourne entre les mains. « Attends. Qu’est-ce que tu crois que je fais de mes journées ? » Le sourire finit par l’emporter ; le cadeau est gardé.",
        "Un long silence. « Je ne sais pas trop quoi en faire, mais… merci, je suppose. » L’outil est rangé sans enthousiasme.",
        "« Ça pourrait être utile. À quelqu’un d’autre, surtout. » Une pointe d’ironie, puis un haussement d’épaules : le cadeau est accepté.",
        "Les sourcils se haussent si haut que vous regrettez presque votre idée. « Bon. Je vais essayer de lui trouver un usage. »"
    ],
    giftToolRejected: [
        "« Tu me prends pour qui ? » L’outil vous est repoussé. « Garde ça. »",
        "Le cadeau est regardé comme une mauvaise plaisanterie. « Tu m’as déjà vu faire ce métier ? Non ? Alors pourquoi ça ? » Il reste dans vos mains.",
        "« Avec ça, je suis censé faire quoi ? » La voix se durcit. « Non. Je n’en veux pas. »",
        "« Merci, mais non. Je ne vais pas porter ça juste pour te faire plaisir. » La main refuse le cadeau.",
        "La mâchoire se crispe. « Si c’est une blague, elle ne me fait pas rire. » L’outil n’est pas accepté."
    ],
    giftExcellent: [
        "« Attends. C'est pour moi, vraiment ? » Le cadeau reste un instant entre vous, puis deux mains le prennent avec soin.",
        "Le cadeau passe dans ses mains. « Je... Merci. » Le regard revient dessus, bien après que les mots se sont arrêtés.",
        "« Ah. Tu viens de ruiner mon discours sur les gens qui ne donnent jamais rien. » Le cadeau est accepté avec un sourire qu'on ne prend pas la peine de cacher.",
        "« Tu pouvais pas mieux tomber. Merci, vraiment. » Les doigts se referment sur le cadeau, puis son regard cherche le vôtre.",
        "« Tu veux vraiment me le donner ? » La question revient au moment de prendre le cadeau. « D'accord. Je vais en prendre soin. »"
    ],
    giftGood: [
        "« Merci. Ça va me servir. » Le cadeau est accepté sans discuter.",
        "Le cadeau passe dans ses mains. Un petit signe de tête, puis : « C'est gentil d'y avoir pensé. »",
        "« Un cadeau ? Sans formulaire ? On progresse. » Le sourire accompagne un vrai merci.",
        "« Oh, merci ! » Le cadeau est pris, examiné, puis tenu contre soi le temps de vous sourire.",
        "« Et toi, tu n'en as pas besoin ? » Une hésitation, puis le cadeau est accepté. « Merci. »"
    ],
    giftNeutral: [
        "« Merci. » Le cadeau est rangé. Vous attendez une autre réaction; elle ne vient pas.",
        "Un bref signe de tête, et le cadeau est accepté. Puis plus rien : on attend visiblement que vous passiez à autre chose.",
        "« Bon. J'ai ça, maintenant. » Le cadeau disparaît parmi ses affaires, sans plus de commentaire.",
        "« Je prends. Merci. » Le cadeau est rangé et le sujet semble clos."
    ],
    giftRejected: [
        "« Non, garde-le. » Le cadeau reste de votre côté.",
        "Une main se lève avant que vous puissiez donner le cadeau. « Je préfère pas. »",
        "« Et après, je te dois quoi ? Non. Garde ça. » Pas moyen de faire passer le cadeau.",
        "« J'en veux pas. » La main repousse le cadeau vers vous.",
        "Le regard va du cadeau à votre visage. « Non. Je sais pas pourquoi tu fais ça. » Rien ne change de mains."
    ],
    complimentGood: [
        "« Tu trouves ? Merci. » Le sourire vient après, quand vous alliez changer de sujet.",
        "« Oh. » Le regard s'échappe une seconde. « Merci. »",
        "« Arrête, tu vas me rendre insupportable. » Le rire dit plutôt : continue.",
        "« Ça fait du bien à entendre. » Les épaules descendent d'un cran, comme quand on pose un sac trop lourd.",
        "« Tu dis pas ça pour me faire plaisir ? » Puis un sourire qu'on essaie de cacher, sans y arriver."
    ],
    complimentBad: [
        "« Mouais. » Le compliment ne va pas plus loin.",
        "Un regard de côté, puis : « On peut parler d'autre chose ? »",
        "« Ça, c'est l'entrée en matière. Et ensuite, tu vas me demander quoi ? »",
        "« Ça sonne faux. » Et on vous dévisage, comme pour trouver où se cache l'arnaque."
    ],
    friendlyGood: [
        "Votre signe est rendu. « Salut. » Cette fois, vous n'avez pas l'impression de déranger.",
        "Un petit signe en retour, discret, mais c'est bien à vous qu'il s'adresse.",
        "« Tiens, un geste aimable. C'est bien à moi que ça s'adresse ? » Le sourire dit de ne pas prendre la question au sérieux.",
        "Le geste vous revient avec un sourire. « Ça fait plaisir. Vraiment. »",
        "Un instant, votre geste semble surprendre. Puis les épaules se détendent et le salut vous est rendu."
    ],
    friendlyBad: [
        "Votre geste reste sans réponse. Il n'a pourtant pas échappé à son regard.",
        "Un léger recul suffit à vous arrêter. « Pas maintenant. »",
        "« On en est déjà là ? J'ai dû rater quelque chose. » Le geste ne vous est pas rendu.",
        "« Pas de ça. » Le geste est coupé net."
    ],
    hugGood: [
        "L'accolade est rendue, brièvement. En vous lâchant, une main s'attarde sur votre épaule une seconde de plus.",
        "Un petit signe de tête vous autorise à approcher. L'accolade est maladroite, mais on vous la rend.",
        "« Attention, j'ai une réputation, moi. » L'accolade vous est rendue quand même, et pas du bout des bras.",
        "« Viens là. » Les bras se referment autour de vous et serrent, longtemps."
    ],
    hugBad: [
        "« Non, pas de ça. » Vous vous arrêtez avant le contact.",
        "Les bras restent le long du corps. Un pas en arrière, et c'est réglé.",
        "« On va garder un peu d'air entre nous, d'accord ? » Et un demi-pas en arrière, pour que ce soit bien clair.",
        "Tout le corps se raidit et recule. « Je veux pas. S'il te plaît. » Vous gardez vos mains pour vous."
    ],
    flirtGood: [
        "« Ah, c'est comme ça ? » Le regard s'attarde sur vous. Cette fois, il n'y a rien à deviner dans le sourire.",
        "« Je pensais pas que tu... » La phrase s'arrête sur un sourire. Le regard, lui, ne s'échappe pas.",
        "« C'était terriblement subtil. Recommence pour voir. » Le sourire vous donne la permission de rire.",
        "« Tu me plais bien aussi. » Les mots viennent simplement, avec un peu plus de rouge aux joues qu'avant."
    ],
    flirtBad: [
        "« Non. Je préfère qu'on en reste là. » Le sourire que vous espériez ne vient pas.",
        "Le regard se détourne. « J'ai compris. Et non. »",
        "« Tu as essayé. Maintenant on peut passer à autre chose. »",
        "« Ça ne m'intéresse pas. » La voix reste basse; le refus n'en est pas moins net."
    ],
    dateGood: [
        "« Oui. » Vous n'aviez même pas fini votre phrase. « J'aimerais bien te revoir. »",
        "« Juste nous deux ? » Après une seconde : « Oui. Ça me plairait. »",
        "« Pour une fois qu'on me propose autre chose qu'une corvée. Oui. »",
        "Un sourire arrive avant les mots. « J'espérais que tu demanderais. »"
    ],
    dateBad: [
        "« Non, merci. » Pas d'excuse polie, pas de « peut-être une autre fois ».",
        "« Je préfère pas. » La voix baisse, mais la réponse ne change pas.",
        "« Je vais nous épargner les mauvaises excuses : non. »",
        "« Merci d'avoir demandé. Mais je n'en ai pas envie. » Un temps, le temps que ça arrive jusqu'à vous."
    ],
    kissGood: [
        "« Oui. » Deux mains prennent votre visage, et le baiser suit. Au moment de se séparer, un sourire s'échappe.",
        "Un oui presque murmuré. Le baiser est bref, et personne ne sait très bien quoi dire juste après.",
        "« Tu vas encore demander longtemps ? » Après ce oui déguisé, on vient chercher le baiser sans vous attendre.",
        "La réponse est oui, et le baiser prend son temps. Ensuite, vous restez proches sans vous presser de parler."
    ],
    kissBad: [
        "« Non. » Un pas en arrière. Il n'y aura pas de baiser.",
        "Le visage se détourne. « Je veux pas. » Vous vous arrêtez.",
        "« N'approche pas. » Vous gardez vos distances.",
        "« Non, s'il te plaît. » Le refus est doux, pas incertain. Vous n'insistez pas."
    ],
    jokeGreat: [
        "Le rire part si vite que votre dernière phrase s'y perd. « Attends, attends... » Impossible de finir sans recommencer à rire.",
        "Une main couvre la bouche, trop tard pour cacher le rire. Les yeux vous disent de ne pas en profiter.",
        "« C'est idiot. » Le fou rire qui suit n'aide pas beaucoup sa cause. « Vraiment idiot. »",
        "« Oh, non ! » Le rire se prolonge, s'arrête, repart quand vos regards se croisent."
    ],
    jokeMild: [
        "Un petit rire, puis un signe de tête : celle-là passe.",
        "Le coin de la bouche frémit. Il faut une seconde avant qu'on ose vous regarder à nouveau.",
        "« Bon. Celle-là, je te l'accorde. » Avec un petit souffle par le nez qui pourrait passer pour un rire.",
        "« Elle est pas mauvaise. » Le sourire reste un peu après que la conversation a repris."
    ],
    jokeFlat: [
        "Vous avez fini. En face, on attend encore la partie drôle.",
        "« Ah. » Rien d'autre. La conversation repart prudemment ailleurs.",
        "« C'était la fin ? » La question semble sincère, ce qui n'aide pas.",
        "Un sourire poli vous vient en aide, mais pas un rire."
    ],
    jokeHurt: [
        "« Je trouve pas ça drôle. » La voix a changé. Vous n'obtiendrez pas de rire en expliquant la blague.",
        "Le sourire s'efface. « Laisse tomber. » Et le regard part ailleurs.",
        "« Et il faudrait que je rie ? » Le regard vous oblige à entendre la question.",
        "Un sourire est tenté, puis abandonné. « Non. S'il te plaît, pas ça. »"
    ],
    badJokeDismissed: [
        "Votre remarque a été entendue ; le regard qui vous répond est froid. Puis on reprend là où on en était, sans vous.",
        "« Si c'est tout... » Un quart de tour, et vous voilà face à une épaule.",
        "« T'as dû y réfléchir longtemps, à celle-là. » Pas un muscle ne bouge sur le visage.",
        "« Fini ? » Rien dans le regard ne vous invite à poursuivre."
    ],
    badJokeOffended: [
        "« Tu te fous de moi ? » Trop tard pour dire que c'était pour rire.",
        "Plus rien ne bouge en face. Puis, tout bas : « C'était vraiment nécessaire ? »",
        "« Tu recommences pas. » Les mots sont détachés, un par un.",
        "« C'est facile pour toi, de rire. » La voix tremble un peu sur la fin."
    ],
    insult: [
        "La mâchoire se serre. « D'accord. C'est donc ça que tu penses. »",
        "Une réponse commence, puis s'arrête. Le regard part ailleurs, mais les mots, eux, sont restés.",
        "« Tu parles toujours comme ça, ou tu fais un effort spécial pour moi ? » Le sourire n'arrive pas jusqu'aux yeux.",
        "« Va te faire foutre. » La réponse ne prend même pas le temps de chercher mieux."
    ],
    spit: [
        "Un revers de manche passe lentement sur la joue. Quand les yeux se relèvent, il n'y a plus rien à se dire.",
        "Un mouvement de recul, puis une main pour essuyer le crachat. Aucun autre mot ne vous est accordé.",
        "« Dégage. » Le crachat est essuyé sans que le regard vous lâche une seconde.",
        "Le premier geste protège le visage, trop tard. Puis un pas de côté, et plus un mot pour vous."
    ],
    intimidateSuccess: [
        "« Bon. D'accord. Qu'est-ce que tu veux ? » La voix a perdu de sa force, pas de son hostilité.",
        "Le regard tombe un instant. « J'ai compris. Vas-y, demande. »",
        "« Pas la peine de continuer. Dis ce que tu veux. » Le ton tient encore; les mains, moins bien.",
        "« Attends. Fais pas ça. » Les mots se bousculent, maintenant. « On peut s'arranger. »"
    ],
    intimidateFailure: [
        "« C'est censé me faire peur ? » Pas un pas en arrière.",
        "La réponse tarde. « Non. » Il vous reste tout votre discours et aucun effet.",
        "« Tu t'écoutes parler, parfois ? » Votre menace vient de devenir embarrassante.",
        "« Essaie. » Le regard reste fixe. Vous n'avez obtenu aucune soumission."
    ],
    extortSuccess: [
        "{amount} jetons vous sont remis. « Voilà. » La main se retire aussitôt.",
        "{amount} jetons, comptés un à un sans un mot. Le dernier hésite entre deux doigts avant de rejoindre les autres dans votre main.",
        "« Prends. Et fiche-moi la paix. » {amount} jetons, et un regard que vous n'êtes pas près d'oublier.",
        "« Ça suffit, alors ? » Les {amount} jetons vous sont tendus avant même que vous répondiez."
    ],
    extortFailure: [
        "« Non. » On vous laisse attendre un moment, histoire que ce soit clair. « Toujours non. »",
        "Les mains restent loin des poches. « Tu n'auras rien. »",
        "« C'est une demande ou une plaisanterie ? Dans les deux cas, c'est non. »",
        "« Va chercher tes jetons ailleurs. » Aucune main ne s'ouvre pour vous."
    ],
    scamSuccess: [
        "« Bon, je te crois. » Les {amount} jetons passent dans votre main. Aucune accusation ne suit.",
        "Les jetons sont recomptés, puis {amount} passent de votre côté. « C'est bien ce qu'on a dit ? » Votre histoire tient encore.",
        "« D'accord. {amount} jetons. » On vous paie, puis on vous laisse finir votre explication en hochant la tête. Ça a marché.",
        "« Je vais te faire confiance. » Les {amount} jetons sont comptés deux fois avant de passer dans votre main. Pas assez de fois."
    ],
    scamFailure: [
        "« Attends. Tout à l'heure, tu disais autre chose. » Il vous manque une explication qui tienne debout.",
        "« Non. Je ne te crois pas. » Le ton est bas et les jetons restent où ils sont.",
        "« Elle est jolie, ton histoire. Tu devrais essayer avec quelqu'un qui n'écoute pas. »",
        "« Tu me prends pour qui ? » Le ton monte, et votre explication se noie dedans."
    ],
    rumorSuccess: [
        "Vous laissez tomber l'histoire comme un détail sans importance. Une question vous revient. Puis une autre. Elle a trouvé preneur.",
        "Vous n'avez pas besoin de hausser le ton. On se penche pour mieux entendre; votre histoire commence à circuler.",
        "« Je dis ça, je dis rien. » Vous en avez pourtant dit assez. L'histoire part sans attendre votre permission.",
        "On vous demande de répéter, pas de prouver. La différence suffit à lancer la rumeur."
    ],
    rumorFailure: [
        "« Tu tiens ça d'où ? » Vous ouvrez la bouche, et rien de crédible n'en sort. L'histoire meurt là.",
        "Les regards se détournent avant la fin. Votre histoire reste avec vous.",
        "« Et tu y crois, toi ? » Personne ne vous facilite la suite.",
        "Vous insistez sur le détail qui devait convaincre. Il attire surtout des questions auxquelles vous ne savez pas répondre."
    ],
    pickpocketTokens: [
        "Vos doigts ramènent {amount} jetons. Vous refermez la main avant qu'ils puissent s'entrechoquer. Rien ne semble avoir été remarqué.",
        "{amount} jetons changent de poche pendant que l'attention est ailleurs. Votre victime continue comme si de rien n'était.",
        "Vous sentez le bord des jetons, en prenez {amount}, retirez la main. Aucun cri derrière vous.",
        "{amount} jetons au fond de la poche. Ils sont à vous, maintenant, et votre main ressort avec l'air de n'avoir rien fait."
    ],
    pickpocketItem: [
        "Vos doigts trouvent {item}, qui file dans votre poche sans attirer un regard.",
        "Discrètement, vous faites passer {item} dans vos affaires. Pas un mouvement de tête en face.",
        "Vous retirez {item} avec précaution. En face, personne ne sourcille.",
        "Un détour de l'attention vous laisse juste le temps de prendre {item}. Puis votre main retrouve une place innocente."
    ],
    pickpocketEmpty: [
        "Rien. Votre main ressort aussi pauvre qu'elle était entrée, sans avoir été remarquée.",
        "Du tissu, une couture, rien à prendre. Vous retirez la main avant de tenter davantage la chance.",
        "La poche fouillée ne vous rapporte rien. Au moins, personne n'a réagi.",
        "Vous cherchez un peu trop longtemps pour ne rien trouver. La main ressort pourtant sans incident."
    ],
    pickpocketFailure: [
        "Une main retient votre poignet. « Tu cherchais quoi ? » La question n'attend pas vraiment de réponse.",
        "Un demi-tour au mauvais moment. Le regard descend jusqu'à votre main. « Dehors. »",
        "« C'est pas ta poche. » Soudain, votre main ne sait plus du tout où se mettre. On vous tourne le dos.",
        "« Enlève ta main. Maintenant. » Après ça, plus rien à se dire."
    ],
    npcGift: [
        "« Tiens. Pour toi. » Vous recevez {gift}. La main ne lâche qu'une fois sûre que vous tenez bien.",
        "On vous glisse {gift}, presque en cachette. « C'est pas grand-chose. » Le regard reste ailleurs pendant que vous acceptez.",
        "« Va pas raconter partout que je deviens aimable. » Vous recevez {gift}, en plein passage, sous les yeux de tous.",
        "« Ça te fera peut-être du bien. » On vous remet {gift}, et vous attendez le prix. Il ne vient pas."
    ],
    npcGiftEmpty: [
        "« Je voudrais bien te donner quelque chose. Là, j'ai rien de libre. » Les mains s'ouvrent, vides, en guise d'excuse.",
        "Une main fouille une poche, puis l'autre, et s'arrête. « Pas cette fois. Pardon. »",
        "« Je t'offrirais bien mes poches vides, mais je m'en sers. » C'est tout ce que vous aurez aujourd'hui : une blague.",
        "« J'aurais aimé te dépanner. Je peux pas, aujourd'hui. » On voit que ça coûte, de le dire."
    ],
    npcRacket: [
        "« {amount} jetons. Comme ça, on continue à bien s'entendre. » Le sourire attend votre réponse.",
        "La voix baisse. « Tu vas me donner {amount} jetons. Pas besoin de faire du bruit. »",
        "« On appelle ça une contribution. {amount} jetons. C'est plus joli comme mot, tu trouves pas ? »",
        "« {amount} jetons. Maintenant. » Une main tendue, paume en l'air, qui n'a pas l'intention de se retirer."
    ],
    npcScam: [
        "« Avec ce permis, tu te compliquerais moins la vie. {amount} jetons. » La pièce estampillée tourne entre ses doigts.",
        "« J'ai ça, si ça t'intéresse. » Un permis vous est montré du bout des doigts. « {amount} jetons. Pas plus. »",
        "« {amount} jetons pour qu'on te laisse tranquille. L'administration, c'est merveilleux. » Le soi-disant permis vous passe sous le nez.",
        "Le permis est présenté sans préambule. « {amount} jetons. Tu le prends ou pas ? »"
    ],
    npcIntimidation: [
        "« Fais attention à la façon dont tu me parles. » Le conseil a tout d'une menace.",
        "Un pas vers vous, puis un autre, sans hausser la voix. « On va bien se comprendre, toi et moi. »",
        "« J'adore les gens qui ont réponse à tout. Ils apprennent vite le silence. » Le sourire s'arrête avant les yeux.",
        "« Me cherche pas. » C'est dit de trop près pour être une simple remarque."
    ],
    npcRumor: [
        "« Tu sais ce qu'on raconte sur toi ? » Un temps. On prend visiblement plaisir à vous faire attendre la suite.",
        "« Il y a une histoire qui tourne. Je pourrais la répéter. » C'est dit gentiment, comme on parle de la météo.",
        "« La vérité, ça compte surtout pour la personne dont on parle. Les autres aiment bien les histoires. »",
        "« Je peux te faire une sale réputation, tu sais. Et j'hésiterai pas longtemps. »"
    ],
    npcRacketPaid: [
        "Vous remettez {amount} jetons. Ils sont comptés sous vos yeux avant que la main disparaisse.",
        "Les {amount} jetons sont pris sans un merci. Puis on s'écarte enfin, juste assez pour que vous respiriez.",
        "« Tu vois, quand tu veux. » Vos {amount} jetons disparaissent. On vous tapote l'épaule, comme à un chien qui a bien obéi.",
        "« C'est bon. » Les {amount} jetons sont empochés. La demande cesse; le regard reste."
    ],
    npcRacketRefused: [
        "Vous refusez. Un long regard, puis la main retombe. Pour aujourd'hui.",
        "Votre refus tombe entre vous et y reste un moment. La main finit par se baisser. « On en reparlera. »",
        "« Comme tu voudras. » Le sourire a disparu. Vous n'avez rien payé.",
        "« Bon. » Le mot claque. « Une autre fois, alors. » Vous gardez vos jetons."
    ],
    npcCounterSuccess: [
        "Vous renvoyez la menace. Quelque chose vacille dans le regard en face, et un pied recule.",
        "Votre réponse coupe court. Un regard de côté, puis on s'écarte pour vous laisser de la place.",
        "« C'était une façon de parler. » L'explication arrive après le recul.",
        "« Laisse tomber. » Mais on vous regarde comme quelqu'un dont on veut retenir le visage."
    ],
    npcCounterFailure: [
        "Vous menacez à votre tour. On vous laisse finir, avec l'air de s'ennuyer un peu plus à chaque mot.",
        "Un long regard accueille votre contre-menace. Aucun pas en arrière ne vient.",
        "« C'est tout ? » Il vous faudrait maintenant une meilleure menace, et vous le savez tous les deux.",
        "« Parle moins fort. Tu crois impressionner qui, comme ça ? » Pas un centimètre de cédé."
    ],
    npcScamAccepted: [
        "Vous payez {amount} jetons et recevez la pièce estampillée. De près, le prétendu permis ne vaut rien.",
        "Les {amount} jetons quittent votre main. Il suffit de regarder le permis de près pour comprendre : un bout de métal sans valeur.",
        "{amount} jetons pour apprendre qu'un tampon ne rend pas un objet officiel. Vous gardez le faux permis.",
        "Vos {amount} jetons sont empochés en un clin d'œil. Vous regardez enfin ce qu'on vous a donné : une pièce sans valeur, qui n'autorise rien du tout."
    ],
    npcScamInspectSuccess: [
        "Vous montrez ce qui ne va pas sur le sceau. La pièce disparaît avant que vous ayez fini.",
        "Le faux se voit enfin. Vous le dites sans hausser la voix. L'offre disparaît avec le permis.",
        "« J'allais te le dire. » Le faux permis disparaît dans une poche. Libre à vous de croire cette nouvelle histoire.",
        "« C'est un faux. » Votre verdict suffit : l'offre s'arrête là, sans paiement."
    ],
    npcScamInspectFailure: [
        "Vous tournez la pièce entre vos doigts. Rien ne vous permet de trancher. « Alors ? » L'offre attend toujours.",
        "Vous cherchez la faille sans la trouver. Ce permis a quelque chose de louche, mais rien que vous puissiez montrer du doigt.",
        "« Il sera pas plus beau si tu le regardes encore. » On attend votre décision. Vous n'avez rien pu prouver.",
        "« Tu le prends ? » L'examen n'a rien donné de certain. Il vous reste à choisir."
    ],
    npcScamRefused: [
        "« Non, merci. » Le permis est rangé sans autre explication.",
        "Vous refusez. La main se referme sur la pièce et la discussion s'arrête là.",
        "« Tu sais pas ce que tu rates. » Vous ratez surtout l'occasion de payer; vos jetons restent avec vous.",
        "« Tant pis pour toi. » Le permis disparaît aussi vite qu'il était apparu."
    ],
    npcIntimidationYield: [
        "Vous ne contestez pas la menace. Un hochement de tête satisfait : pas besoin de la répéter.",
        "Vous laissez passer les mots. Le silence est pris pour un accord.",
        "« Tu vois, on se comprend. » La phrase vous attribue un accord que vous n'avez pas prononcé.",
        "« Bien. » Et l'on vous lâche. Vous n'avez pas relevé le défi."
    ],
    npcIntimidationStandSuccess: [
        "Vous restez sur votre position. On attend un recul qui ne vient pas, puis les yeux se détournent.",
        "Le silence s'allonge. Vous ne bougez pas. Ce n'est pas vous qui rompez le face-à-face.",
        "« Bon, on va pas y passer la journée. » Et l'on recule, comme si c'était une question d'emploi du temps.",
        "« Très bien. » Le ton reste mauvais, mais la pression cesse."
    ],
    npcIntimidationStandFailure: [
        "Vous tenez votre place, mais votre voix accroche. On l'a entendue, et on ne l'oubliera pas tout de suite.",
        "Vous tentez de soutenir le regard. Un instant de trop, et vos yeux cèdent les premiers.",
        "« Faut y croire, quand on prend cet air-là. » Votre hésitation n'est pas passée inaperçue.",
        "« Tu trembles. » Que ce soit peu ou beaucoup, votre assurance ne convainc pas."
    ],
    npcRumorIgnored: [
        "Vous ne répondez pas. L'histoire continue pourtant de circuler, sans votre version pour l'accompagner.",
        "Vous vous taisez. Ça clôt la conversation, pas les bouches. Le soir même, deux personnes baissent la voix quand vous passez.",
        "« Pas de réponse ? » Vous n'en donnez pas. Cela n'empêche pas la rumeur de faire son chemin.",
        "Vous choisissez de ne pas entrer dans le jeu. Votre réputation en prend tout de même un coup."
    ],
    npcRumorPersuadeSuccess: [
        "« Bon. Je vais pas la répéter. » Votre argument a arrêté cette bouche-là, au moins.",
        "Un long silence, le temps de peser ce que vous avez dit. « D'accord. » Il n'est plus question de rumeur.",
        "« Je vais donc me priver d'une bonne histoire. Quel sacrifice. » Ça grince, mais c'est un oui : l'histoire n'ira pas plus loin.",
        "« Entendu. Ça reste ici. » Vous obtenez l'accord sans obtenir d'excuses."
    ],
    npcRumorPersuadeFailure: [
        "« Tu peux dire ce que tu veux. » Vos explications glissent. L'histoire fera son chemin, et elle vous fera du tort.",
        "On vous écoute jusqu'au bout, poliment, et ça ne change rien. Ce n'est pas votre version qui va circuler.",
        "« C'est bien expliqué. Presque trop. » Vous n'avez pas désamorcé la rumeur.",
        "« Non. Je vais le dire. » L'affaire sort de cette conversation et votre réputation en souffre."
    ],
    intimidatePersonalInfo: [
        "« D'accord. Voilà ce que tu voulais savoir. » {information}",
        "La réponse vient presque à voix basse. {information}",
        "« Tu l'as, ton renseignement. Maintenant, laisse-moi. » {information}",
        "« Je vais répondre. Attends. » Les mots se pressent. {information}"
    ],
    intimidatePersonalNone: [
        "« Je sais pas quoi te dire de plus. » La pression n'arrache aucun renseignement nouveau.",
        "Le silence se prolonge. Cette fois, il n'y a rien d'autre à vous apprendre.",
        "« Tu le sais déjà. Je vais pas inventer. » Vous n'obtenez rien de nouveau.",
        "« Je cherche, je cherche... » La peur ne fait pas apparaître un renseignement."
    ],
    intimidateOtherInfo: [
        "Un regard autour de vous, puis la réponse. {information}",
        "« Ne dis pas que ça vient de moi. » La voix devient très basse. {information}",
        "« C'est tout ce que je te donne. » La réponse est brève. {information}",
        "« Tu vas me laisser tranquille après ? » Vous n'avez pas le temps de promettre. {information}"
    ],
    intimidateOtherNone: [
        "« J'ai rien d'autre. » Aucun renseignement utilisable ne vient.",
        "Un non de la tête, plusieurs fois. Vous avez obtenu de la peur, pas un nouveau nom.",
        "« Je vais pas te sortir un nom au hasard. » La demande reste sans résultat.",
        "« Je sais pas. Je te jure. » Aucun fait nouveau ne suit les protestations."
    ],
    intimidateTokens: [
        "{amount} jetons au bout d'un bras tendu, le plus loin possible du corps. « Prends-les. » Vous les prenez.",
        "{amount} jetons sont comptés en silence, puis laissés dans votre main.",
        "« Voilà tes {amount} jetons. » Les mots vous sont jetés plus durement que le paiement.",
        "Les doigts s'emmêlent dans le comptage. {amount} jetons vous sont finalement remis."
    ],
    intimidateNoTokens: [
        "« J'en ai pas. » La recherche ne produit aucun jeton.",
        "Des poches sont montrées. Rien à vous donner, et toujours aucun mot.",
        "« Vide. Tu veux que je fasse quoi ? » Aucun paiement ne suit.",
        "« Je te les donnerais. Regarde. Mais regarde ! » Les poches sont retournées l'une après l'autre. Rien."
    ],
    intimidateItem: [
        "« Tiens. » Vous recevez {item}. La main se retire aussitôt, comme d'un feu.",
        "Les doigts tardent à lâcher {item}. Ils finissent par céder, sans un mot de plus.",
        "« Prends ça, alors. » {item} rejoint vos affaires. Le ton ne laisse pas confondre la remise avec un cadeau.",
        "« Ça te suffit ? » Vous recevez {item}. La question reste sans garantie."
    ],
    intimidateNoItem: [
        "Rien parmi ses affaires ne peut vous être remis. La menace ne vous rapporte aucun objet.",
        "Les mains reviennent vides et restent ouvertes devant vous, en attendant la suite.",
        "« Y a rien à prendre. » La fouille ne vous donne pas de raison de contredire.",
        "« Je peux pas te donner ce que j'ai pas. » Aucun objet ne change de mains."
    ],
    intimidateWalkAway: [
        "Vous arrêtez là. Les épaules ne se relâchent qu'une fois que vous avez reculé.",
        "Vous n'exigez rien d'autre. Le silence vous accompagne jusqu'à la fin de l'échange.",
        "« C'est bon ? » Vous mettez fin à la pression. La question n'avait rien d'un remerciement.",
        "Un regard, pour vérifier que vous ne demandez vraiment plus rien. Alors seulement, la respiration ralentit."
    ],
    intimidateAlreadyStripped: [
        "« Tu m'as déjà fait le coup. » Vous ne tirerez rien de plus de cette pression pour le moment.",
        "La menace est connue, maintenant. La bouche se ferme, et vous n'obtenez rien de plus.",
        "« Encore ? Non. » La menace reste désagréable, mais ne rapporte pas une seconde prise.",
        "« J'ai déjà fait ce que tu voulais. J'ai déjà tout fait. » Vous n'obtenez rien de plus."
    ]
};


/* Consolidated social interface text (FR). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "social.action.cooldown": "Vous avez déjà essayé cela avec cette personne récemment. Laissez-lui un peu de temps avant de recommencer.",
    "social.gift": "Offrir un cadeau",
    "social.gift.prompt": "Choisissez ce que vous souhaitez offrir.",
    "social.gift.none": "Vous n’avez rien de convenable à offrir pour le moment.",
    "social.gift.cancel": "Ne rien offrir",
    "social.gift.food": "Une ration de nourriture",
    "social.gift.water": "Une gourde d’eau",
    "social.gift.tokens": "Cinq jetons métalliques",
    "social.gift.count": "{name} ×{count}",
    "social.compliment": "Faire un compliment sincère",
    "social.friendlyGesture": "Faire un geste amical",
    "social.hug": "Proposer une accolade",
    "social.flirt": "Flirter légèrement",
    "social.date": "Proposer de se retrouver plus tard",
    "social.kiss": "Proposer un baiser",
    "social.joke": "Faire une blague",
    "social.badJoke": "Faire une mauvaise blague",
    "social.insult": "L’insulter",
    "social.spit": "Lui cracher au visage",
    "social.intimidate": "Tenter de l’intimider",
    "social.extort": "Lui réclamer des jetons",
    "social.scam": "Tenter de l’escroquer",
    "social.rumor": "Faire courir une rumeur à son sujet",
    "social.pickpocket": "Tenter de lui faire les poches",
    "social.npc.racket.pay": "Donner {amount} jetons",
    "social.npc.racket.refuse": "Refuser",
    "social.npc.scam.accept": "Accepter l’offre pour {amount} jetons",
    "social.npc.scam.inspect": "Examiner l’offre [Observation {value}]",
    "social.npc.scam.refuse": "Décliner l’offre",
    "social.npc.intimidation.yield": "Baisser les yeux",
    "social.npc.intimidation.stand": "Tenir bon [Volonté {value}]",
    "social.npc.rumor.ignore": "Ignorer la menace",
    "social.npc.rumor.persuade": "Tenter de l’en dissuader [Persuasion {value}]",
    "social.npc.counterIntimidate": "Menacer en retour [Intimidation {value}]",
    "social.intimidate.reward.prompt": "La personne a cédé. Qu’exigez-vous ?",
    "social.intimidate.reward.personal": "Exiger des informations sur cette personne",
    "social.intimidate.reward.other": "Exiger des informations sur quelqu’un d’autre",
    "social.intimidate.reward.tokens": "Exiger ses jetons",
    "social.intimidate.reward.item": "Exiger un objet",
    "social.intimidate.reward.stop": "Ne rien exiger de plus"
});

Object.assign(setup.translations.fr, {
    "npc.initiative.aid.title": "Une aide inattendue",
    "npc.initiative.aid.scene@hard": "{name} vous attrape par la manche, sans douceur.\n\n— Toi. Tu traînais devant les étals avec la tête de quelqu'un qui compte ce qu'il n'a pas.\n— Et alors ?\n— Et alors, prends ça.\n\nQuelque chose vous est fourré dans la main.\n\n— Et ne me remercie pas. Je déteste ça. Je veux juste plus te voir avec cette tête-là, elle me coupe l'appétit.",
    "npc.initiative.aid.scene@soft": "{name} vous rejoint dans le passage, un peu [[name|essoufflé|essoufflée]] d'avoir couru, et vous tend quelque chose sans rien dire d'abord.\n\n— Je t'ai [[player|vu|vue]] devant les étals. Tu avais l'air… enfin. Je sais ce que c'est.\n\nLa main reste tendue, un peu tremblante.\n\n— Prends. Moi aussi, quelqu'un l'a fait pour moi, la première semaine. Je n'ai jamais su son nom.",
    "npc.initiative.aid.scene": "{name} vous rejoint dans le passage avec quelque chose serré dans la main.\n\n— Attends. Je t'ai [[player|vu|vue]] regarder les étals tout à l'heure.\n— Et alors ?\n— Rien. Enfin, j'ai ce qu'il faut pour dépanner.\n\nUn regard glisse vers les gens qui passent.\n\n— Ne va pas raconter que je distribue mes affaires à tout le quartier. Je veux simplement que tu en aies l'usage. C'est tout.\n\nLa main reste tendue. Vous n'avez rien demandé.",
    "npc.initiative.aid.accept": "Accepter l’aide",
    "npc.initiative.aid.decline": "Refuser",
    "npc.initiative.aid.resultTitle": "Aide",
    "npc.initiative.aid.result.accept": "Vous acceptez {gift}. {name} vous laisse à peine commencer vos remerciements.\n\n— Garde-les pour quand quelqu'un te demandera un coup de main.\n\nPuis un sourire, un peu embarrassé :\n— Et non, c'est pas une manière de te faire payer plus tard.",
    "npc.initiative.aid.result.decline": "Vous refusez. {name} regarde ce qui était proposé, puis referme la main.\n\n— D'accord. J'ai cru que ça t'arrangerait.\n\nVous commencez à expliquer, mais un geste vous arrête.\n\n— Pas besoin de te justifier. Je vais trouver quoi en faire.\n\nLa proposition ne revient pas.",
    "npc.initiative.favorOffer.title": "Rien n’est gratuit",
    "npc.initiative.favorOffer.scene@hard": "{name} vous coince à l'écart du passage, une épaule contre le mur.\n\n— J'ai de quoi te dépanner. En échange, tu me devras un service.\n— Lequel ?\n— Celui dont j'aurai besoin. Le jour où j'en aurai besoin.\n\nPas de sourire.\n\n— Tu dis oui ou tu dis non. Mais si tu dis oui, je ne veux pas entendre de « mais » le jour où je viendrai frapper.",
    "npc.initiative.favorOffer.scene@soft": "{name} attend que vous soyez à l'écart, puis parle si bas qu'il faut se pencher.\n\n— Je peux t'aider. Vraiment. Et si un jour j'ai besoin d'un coup de main… tu pourrais me le rendre. Seulement si tu peux.\n— Quel genre de coup de main ?\n— Je ne sais pas encore. Rien de mal. Je te le promets.\n\nUn sourire gêné.\n\n— Tu as le droit de dire non. Je préfère ça à un oui qui te pèserait.",
    "npc.initiative.favorOffer.scene": "{name} attend que vous soyez à l'écart du passage principal.\n\n— Je peux t'aider. J'ai de quoi te dépanner.\n— Et tu veux quoi ?\n— Un service. Pas des jetons. Un service, quand j'en aurai besoin.\n\nVous demandez lequel. Un petit rire répond à la question.\n\n— Si je le savais, je te le dirais. Et tu pourrais refuser tout de suite. Réfléchis : je préfère un vrai oui à quelqu'un qui fera la tête après.",
    "npc.initiative.favorOffer.accept": "Accepter et devoir un service",
    "npc.initiative.favorOffer.decline": "Refuser l’arrangement",
    "npc.initiative.favorOffer.resultTitle": "Un service à rendre",
    "npc.initiative.favorOffer.result.accept": "Vous recevez {gift}. {name} ne compte pas de jetons en retour.\n\n— C'est entendu, alors ?\n— Un service.\n— Un service. Je m'en souviendrai.\n\nLa personne vous laisse partir sans ajouter de conditions, ce qui n'est pas tout à fait rassurant. Services encore dus : {favors}.",
    "npc.initiative.favorOffer.result.decline": "Vous déclinez le marché. {name} range tranquillement ce qui était proposé.\n\n— Tant mieux que tu le dises maintenant. J'aurais pas aimé courir après un service promis à contrecœur.\n\nUn silence, puis :\n— Ça ne veut pas dire qu'on doit se faire la tête.",
    "npc.initiative.loanOffer.title": "Un prêt privé",
    "npc.initiative.loanOffer.scene@hard": "{name} fait claquer des jetons dans sa paume en vous regardant arriver.\n\n— Il paraît que tu tires la langue. Je peux t'avancer {amount} jetons.\n— Avec un supplément ?\n— Évidemment, avec un supplément. Je ne suis pas l'Assemblée.\n\nUne feuille couverte de chiffres apparaît.\n\n— Tout est écrit. Et je retrouve toujours ceux qui oublient ce qui est écrit. Toujours.",
    "npc.initiative.loanOffer.scene@soft": "{name} compte des jetons dans un coin, vous aperçoit et hésite avant de s'approcher.\n\n— Je ne veux pas me mêler de tes affaires. Mais si tu as besoin de tenir quelques jours, je peux t'avancer {amount} jetons.\n— Avec un supplément ?\n— Un petit. Il faut bien que je mange aussi. Je suis [[name|désolé|désolée]].\n\nLa feuille de chiffres est tendue avec une sorte d'excuse dans le geste.\n\n— On l'écrit, comme ça personne n'a à y repenser la nuit.",
    "npc.initiative.loanOffer.scene": "{name} compte des jetons dans un coin, vous aperçoit et referme la main.\n\n— J'ai entendu dire que tu cherchais à tenir quelques jours. Je peux t'avancer {amount} jetons.\n— Avec un supplément ?\n— On fera le compte. Et on l'écrira.\n\n[[name|Il|Elle]] retourne une petite feuille couverte de chiffres.\n\n— Je sais ce que ça fait de chercher quelqu'un qui te doit de l'argent. J'aimerais éviter qu'on en arrive à se guetter dans les couloirs.",
    "npc.initiative.loanOffer.accept": "Emprunter {amount} jetons",
    "npc.initiative.loanOffer.ask": "Demander combien il faudra rendre",
    "npc.initiative.loanOffer.answer.terms": "— Combien, au bout du compte ?\n\n{name} retourne la feuille et pose le doigt sur une ligne.\n\n— {amount} maintenant. {owed} à rendre, dans {days} jours. Pas un de plus, pas un jour de plus.\n— Et si je suis en retard ?\n— Alors on se guettera dans les couloirs. C'est justement ce que j'aimerais éviter.",
    "npc.initiative.loanOffer.decline": "Ne pas emprunter",
    "npc.initiative.loanOffer.resultTitle": "Dette privée",
    "npc.initiative.loanOffer.result.accept": "{name} compte {amount} jetons sur une surface plane, puis vous montre le total dû : {owed}.\n\n— Vérifie. Je préfère qu'on se dispute maintenant sur un chiffre, pas après.\n\nVous refaites le compte ensemble. Quand vous prenez l'argent, la personne garde le papier, soigneusement plié.",
    "npc.initiative.loanOffer.result.decline": "Vous dites que vous ne prendrez pas le prêt. {name} range ses jetons.\n\n— C'était une offre, pas une sommation.\n\nLe carnet se referme.\n— Et ne va pas croire que ça m'offense. J'aime aussi quand mes jetons restent dans ma poche.",
    "npc.initiative.callFavor.title": "Un service réclamé",
    "npc.initiative.callFavor.scene@hard": "{name} vous barre la sortie avant que vous ayez fait trois pas.\n\n— Le service. C'est aujourd'hui. Des caisses à déplacer, une heure.\n— Là, maintenant ?\n— Là, maintenant. Tu croyais que j'avais oublié ? Je n'oublie rien, c'est même ma seule qualité.\n\nUn pouce désigne les caisses.\n\n— Tu viens, ou je raconte à tout le passage comment tu paies tes dettes.",
    "npc.initiative.callFavor.scene@soft": "{name} vous rattrape, [[name|gêné|gênée]], en se frottant les mains sur son tablier.\n\n— Je n'aime pas demander. Mais tu te souviens du service ? J'ai des caisses à déplacer, et mon dos ne veut plus.\n— Aujourd'hui ?\n— Si tu peux. Une heure, pas plus. Si tu ne peux pas, je comprendrai. Je trouverai bien.\n\nOn sent qu'[[name|il|elle]] ne trouvera pas.",
    "npc.initiative.callFavor.scene": "{name} vous trouve au moment où vous alliez partir.\n\n— Tu te souviens du service ? J'ai des caisses à déplacer. Une heure, pas la journée.\n— Aujourd'hui ?\n— Oui. J'aurais préféré te demander hier, mais hier je ne savais pas qu'on allait me laisser tout ce bazar.\n\nUn regard vers les caisses, puis vers vous.\n\n— Je peux les porter avec quelqu'un. Je ne peux pas les faire disparaître en les regardant. Tu viens ?",
    "npc.initiative.callFavor.accept": "Lui donner une heure",
    "npc.initiative.callFavor.refuse": "Refuser de rendre le service",
    "npc.initiative.callFavor.resultTitle": "Le service",
    "npc.initiative.callFavor.result.accept": "Vous passez une heure à porter les caisses avec {name}. La dernière est plus lourde qu'annoncé.\n\n— Je l'avais oubliée, celle-là.\n— Évidemment.\n— Bon, tu peux me le reprocher. Mais pose-la d'abord.\n\nOn vous remercie sans cérémonie. Services encore dus : {favors}.",
    "npc.initiative.callFavor.result.refuse": "Vous refusez de venir. {name} reste devant les caisses, sans parler pendant un instant.\n\n— Je vais me débrouiller autrement, alors.\n\nLa réponse est calme. Ce qui suit l'est moins.\n\n— La prochaine fois, quand tu me diras « tu peux compter sur moi », je saurai ce que ça vaut.\n\nServices encore dus : {favors}.",
    "npc.initiative.debtDemand.title": "Une dette a un visage",
    "npc.initiative.debtDemand.scene@hard": "{name} vous plaque un bout de papier contre la poitrine : {amount} jetons.\n\n— Tu sais lire ? Alors lis.\n— Tu aurais pu me demander ça autrement.\n— J'ai demandé autrement. Deux fois. Dans ma tête, je t'ai même demandé poliment.\n\nLe papier reste appuyé, un peu trop fort.\n\n— Alors maintenant, tu me dis ce que tu comptes faire. Et tu le dis vite.",
    "npc.initiative.debtDemand.scene@soft": "{name} vous aborde en tortillant un bout de papier, sans oser le déplier tout de suite. Dessus : {amount} jetons.\n\n— Pardon. Je déteste faire ça.\n— Tu aurais pu m'en parler avant.\n— Je sais. J'ai essayé trois fois. Je n'ai jamais réussi à finir ma phrase.\n\nLe papier tremble un peu.\n\n— C'est juste que… j'en ai besoin, moi aussi. Tu crois que tu pourras ?",
    "npc.initiative.debtDemand.scene": "{name} vous arrête au milieu du passage et vous montre un chiffre griffonné sur un bout de papier : {amount} jetons.\n\n— Ça te dit quelque chose ?\n— Tu aurais pu me demander ça autrement.\n— J'aurais pu. J'ai déjà répété la somme assez souvent dans ma tête.\n\nLe papier est replié, puis rouvert.\n\n— Je veux juste savoir ce que tu comptes faire. Parce que j'ai aussi mes journées à organiser, moi.",
    "npc.initiative.debtDemand.pay": "Payer ce que vous pouvez ({amount} jetons)",
    "npc.initiative.debtDemand.extend": "Demander un délai",
    "npc.initiative.debtDemand.refuse": "Dire que vous ne paierez pas",
    "npc.initiative.debtDemand.resultTitle": "Dette privée",
    "npc.initiative.debtDemand.result.gone": "{name} reprend le registre, tourne deux pages et revient en arrière.\n\n— Attends. Non... c'est déjà réglé.\n\nVous laissez le silence durer un peu.\n\n— Bon. Je me suis [[name|trompé|trompée]]. Pas besoin de me regarder comme ça, je le reconnais.\n\nAucune dette ne reste à payer.",
    "npc.initiative.debtDemand.result.partial": "Vous versez {paid} jetons. {name} les aligne avant de refermer le poing.\n\n— D'accord. Je prends ce que tu peux donner aujourd'hui.\n— Et le reste ?\n— Le reste existe encore. Tu veux que je fasse semblant de l'oublier ?\n\nLe nouveau solde est de {remaining} jetons.",
    "npc.initiative.debtDemand.result.paid": "Vous remettez {paid} jetons à {name}. Ils sont comptés deux fois, lentement.\n\n— Bon. Voilà. C'est tout.\n\nVous attendez encore quelque chose.\n\n— Quoi ? Tu veux que je te fasse un discours ? On est quittes.",
    "npc.initiative.debtDemand.result.extended": "Vous demandez deux jours de plus. {name} ne répond pas tout de suite, puis sort le papier froissé.\n\n— Quarante-huit heures. Et un jeton de plus pour le délai.\n— Tu pourrais au moins me faire confiance.\n— Je te fais assez confiance pour patienter. Pas pour oublier de compter.\n\nLe total à rendre est désormais de {amount} jetons.",
    "npc.initiative.debtDemand.answer.extensionRefused": "Vous demandez du temps. {name} secoue la tête avant même que vous ayez fini.\n\n— Non. Je t'en ai déjà laissé.\n— Je ne te demande pas de faire cadeau de la dette.\n— Moi non plus. Je te demande de la payer.",
    "npc.initiative.debtDemand.result.refuse": "Vous annoncez que vous ne paierez pas. {name} vous regarde, comme pour vérifier que vous n'allez pas ajouter « pour l'instant ».\n\n— Tu peux refuser de me parler. Tu peux même refuser de me regarder. Ça ne fait pas disparaître les jetons.\n\n[[name|Il|Elle]] replie le papier, très soigneusement.",
    "npc.initiative.grudge.title": "Pas oublié",
    "npc.initiative.grudge.scene@hard": "{name} vous rentre dedans, exprès, épaule contre épaule.\n\n— Tiens. Toi.\n— Qu'est-ce que tu veux ?\n— Rien. Je voulais juste voir si tu baissais encore les yeux quand tu me croises.\n\nVous ouvrez la bouche. On vous coupe.\n\n— Garde tes excuses. Je me souviens de ce que tu as fait. Et je vais m'en souvenir longtemps, crois-moi. J'ai que ça à faire, le soir.\n\n[[name|Il|Elle]] reste [[name|planté|plantée]] devant vous, à attendre que vous fassiez le premier pas de côté.",
    "npc.initiative.grudge.scene@soft": "{name} s'arrête devant vous, et vous voyez [[name|qu'il|qu'elle]] a les yeux rouges.\n\n— Je peux te parler ? Juste une minute.\n— Vas-y.\n— Je n'arrive pas à passer à autre chose. J'ai essayé. Je me dis que tu avais sûrement tes raisons, et puis je me souviens de ce que tu as fait, et ça recommence.\n\nUne main essuie vite un œil.\n\n— Je ne veux pas te crier dessus. Je voudrais juste comprendre. Est-ce que tu t'en souviens, au moins ?",
    "npc.initiative.grudge.scene": "{name} vous barre la route sans hausser la voix.\n\n— Je peux te poser une question ?\n— Vas-y.\n— Quand tu me croises, tu te dis quoi ? Qu'on a oublié ?\n\nVous tentez de répondre, mais un geste vous arrête.\n\n— Non, attends. Je veux pas une belle explication. Je voudrais juste savoir si tu te souviens de ce que tu as fait.\n\n[[name|Il|Elle]] attend devant vous. Cette histoire ne s'est manifestement pas terminée le jour où vous avez cessé d'en parler.",
    "npc.initiative.grudge.memory": "Ce qui ne passe toujours pas : {memory}.",
    "npc.initiative.grudge.apologize": "Le reconnaître et présenter vos excuses",
    "npc.initiative.grudge.dismiss": "Lui dire de passer à autre chose",
    "npc.initiative.grudge.resultTitle": "Une vieille rancune",
    "npc.initiative.grudge.result.apologize": "Vous présentez des excuses sans chercher à expliquer pourquoi l'autre aurait dû comprendre. {name} écoute, puis regarde ailleurs.\n\n— Merci de l'avoir dit.\n\nVous demandez si cela arrange les choses.\n\n— Pas aujourd'hui. Mais c'était pire quand tu faisais comme si rien ne s'était passé.",
    "npc.initiative.grudge.result.dismiss": "Vous dites à {name} d'arrêter de revenir sur le passé.\n\n— Ah. D'accord. Donc je dois aussi choisir le moment où ça m'arrange de m'en souvenir ?\n\nVous haussez les épaules. La réponse arrive plus bas :\n\n— J'avais encore envie de croire que tu pouvais entendre. C'est réglé.\n\n[[name|Il|Elle]] s'éloigne sans chercher une autre explication.",
    "npc.initiative.sexualApproach.title": "Une invitation sans détour",
    "npc.initiative.sexualApproach.scene.compulsion": "{name} s'approche sans prendre le temps de préparer une introduction.\n\n— Je sais, je tombe comme ça. Mais je passe mon temps à me demander si tu me regardes de la même façon.\n\n[[name|Il|Elle]] sourit, un peu trop vite.\n\n— Si tu en as envie, on peut se retrouver à l'écart. Maintenant ou une autre fois, comme ça t'arrange.\n\n[[name|Il|Elle]] attend la réponse sans faire semblant d'être [[name|venu|venue]] parler d'autre chose.",
    "npc.initiative.sexualApproach.scene.desire": "{name} s'arrête près de vous, regarde les autres s'éloigner, puis revient à votre visage.\n\n— J'avais prévu de te parler de quelque chose de tout à fait banal. J'ai oublié quoi.\n\nUn sourire, cette fois sans plaisanter.\n\n— J'ai envie d'être [[name|seul|seule]] avec toi un moment. Ça te plairait qu'on trouve un endroit tranquille ?\n\nLa proposition reste là, sans autre exigence.",
    "npc.initiative.sexualApproach.acceptNow": "Suivre {name} maintenant",
    "npc.initiative.sexualApproach.acceptLater": "Accepter de se voir plus tard",
    "npc.initiative.sexualApproach.later": "Proposer un autre moment",
    "npc.initiative.sexualApproach.decline": "Refuser",
    "npc.initiative.sexualApproach.resultTitle": "Une invitation",
    "npc.initiative.sexualApproach.result.scheduled": "Vous convenez de vous revoir. La personne vérifie une dernière fois le lieu : {place}, le {date} à {time}.\n\n— D'accord. Je vais essayer de ne pas arriver avec une demi-heure d'avance.\n\nLe rendez-vous est fixé et ajouté à vos tâches. Pour le reste, vous déciderez ensemble le moment venu.",
    "npc.initiative.sexualApproach.result.scheduleFailed": "Vous cherchez un moment pour vous retrouver, mais chaque possibilité se heurte à une obligation.\n\n— On dirait que nos journées le font exprès, dit la personne avec un sourire fatigué.\n\nVous n'arrivez pas à fixer de rendez-vous. L'intérêt est réel ; rien n'est inscrit dans vos tâches.",
    "npc.initiative.sexualApproach.result.decline": "Vous refusez l'invitation. {name} baisse les yeux une seconde, puis acquiesce.\n\n— D'accord. Je suis [[name|venu|venue]] te le demander, pas te convaincre à tout prix.\n\n[[name|Il|Elle]] s'écarte pour vous laisser passer.",
    "npc.initiative.romanticApproach.title": "On est venu vous chercher",
    "npc.initiative.romanticApproach.scene@hard": "{name} se plante devant vous, bras croisés, comme pour une négociation.\n\n— Bon. Je vais pas tourner autour du pot, j'ai horreur de ça.\n— Je t'écoute.\n— Tu me plais. Je voudrais passer du temps avec toi. Seul à seul. Pas entre deux corvées.\n\nLe menton se relève, un peu trop haut pour être tout à fait sûr de lui.\n\n— Voilà. C'est dit. Tu réponds oui ou non, et on passe à autre chose.",
    "npc.initiative.romanticApproach.scene@soft": "{name} vous attend près du passage depuis un moment, à en juger par la façon dont [[name|il|elle]] sursaute en vous voyant.\n\n— Ah. Bonjour. Je… j'avais préparé quelque chose de mieux.\n— Je t'écoute.\n— J'aimerais passer du temps avec toi. Juste nous deux. Si ça te dit. Sinon, on oublie, je te promets que je ne serai pas bizarre après.\n\nUn rire nerveux.\n\n— Enfin, un peu bizarre. Mais pas longtemps.",
    "npc.initiative.romanticApproach.scene": "{name} vous rattrape, perd la première phrase en route et recommence.\n\n— J'avais une question. Non, en fait, une proposition.\n— Je t'écoute.\n— J'aimerais passer du temps avec toi. Juste nous deux. Pas entre deux tâches, pas cinq minutes dans un couloir.\n\nUne pause. [[name|Il|Elle]] regarde ses mains comme si elles pouvaient lui souffler la suite.\n\n— Tu peux dire non. Je voudrais simplement savoir si ça te ferait plaisir aussi.",
    "npc.initiative.romanticApproach.accept": "Accepter",
    "npc.initiative.romanticApproach.decline": "Refuser avec douceur",
    "npc.initiative.romanticApproach.resultTitle": "Une invitation personnelle",
    "npc.initiative.romanticApproach.result.scheduled": "Vous acceptez. Le rendez-vous est fixé à {place}, le {date} à {time}.\n\n— Vraiment ? Bon. Pardon, je sais ce que tu viens de dire.\n\nLe sourire arrive avec un peu de retard. La date est ajoutée à vos tâches ; vous pourrez vous retrouver sans précipitation.",
    "npc.initiative.romanticApproach.result.scheduleFailed": "Vous acceptez l'idée de vous voir, puis comparez les moments où vous pourriez vous libérer.\n\n— Celui-là, impossible. Et le suivant ?\n— Pas davantage.\n\nUn rire déçu échappe à la personne en face de vous.\n\n— On n'est pas très doués pour commencer, hein ?\n\nAucun rendez-vous n'a pu être programmé. Vous vous séparez sans date précise.",
    "npc.initiative.romanticApproach.result.decline": "Vous refusez doucement. {name} acquiesce avant la fin de votre phrase.\n\n— Oui. D'accord. Merci de ne pas m'avoir [[name|laissé|laissée]] deviner pendant des jours.\n\n[[name|Il|Elle]] essaie de sourire et n'y arrive qu'à moitié.\n\n— Je vais avoir l'air [[name|idiot|idiote]] un petit moment. Ça passera.",
    "npc.initiative.gift.food": "une ration de nourriture",
    "npc.initiative.gift.water": "une gourde d’eau",
    "npc.initiative.gift.tokens": "{amount} jetons",
    "npc.memory.romanticApproachDeclined": "le moment où vous avez refusé son invitation personnelle",
    "npc.initiative.coercion.title": "Un refus qui ne suffit pas",
    "npc.initiative.coercion.scene.retaliation": "Votre refus vient de tomber. {name} ne bouge plus.\n\n— Très bien. Au moins, je sais ce que tu penses de moi.\n— Ce n'est pas ce que j'ai dit.\n— Ça revient au même pour moi.\n\n[[name|Il|Elle]] regarde autour [[name|de lui|d'elle]], comme pour s'assurer qu'on n'a pas entendu.\n\n— Ne t'étonne pas si je me souviens de cette conversation.\n\nCe n'est plus une invitation. Vous avez dit non, et on cherche maintenant à vous le faire regretter.",
    "npc.initiative.coercion.scene.manipulation": "{name} reste près de vous après votre refus.\n\n— J'ai été là pour toi, pourtant. Et là, quand c'est moi qui demande...\n— Je t'ai répondu.\n— Je sais. Je l'ai entendu.\n\nMais la personne continue, plus bas :\n\n— Tu pourrais au moins essayer de comprendre ce que ça me fait. Juste cinq minutes.\n\nVous reconnaissez la même demande sous une autre forme. La réponse n'a pas changé.",
    "npc.initiative.coercion.scene.blackmail": "{name} attend que les passants soient plus loin avant de reprendre.\n\n— Tu peux refuser. Mais tu sais comment vont les histoires, ici. Une phrase au bon endroit et les gens se mettent à poser des questions.\n— Tu me menaces ?\n— Je te dis ce qui peut arriver.\n\n[[name|Il|Elle]] essaie de sourire.\n\n— On pourrait éviter d'en arriver là.\n\nLe sourire ne monte pas jusqu'aux yeux.",
    "npc.initiative.coercion.scene.intimidation": "{name} se place dans votre passage au moment où vous voulez partir.\n\n— Attends. J'ai pas fini.\n— Moi, si.\n\n[[name|Il|Elle]] ne s'écarte pas.\n\n— Tu pourrais me regarder quand je te parle.\n\nVous répétez que vous partez. Ce qui vous retient n'est pas un argument : c'est quelqu'un qui a décidé d'occuper la place devant vous.",
    "npc.initiative.coercion.scene.force": "Vous reculez pour partir. {name} vous attrape le bras.\n\n— Lâche-moi.\n— Deux secondes, écoute au moins...\n— Lâche-moi.\n\nLa prise se resserre quand vous essayez de la défaire. Les paroles continuent, mais vous êtes déjà [[player|occupé|occupée]] à retrouver votre liberté de mouvement.",
    "npc.initiative.coercion.leave": "Refuser de nouveau et partir",
    "npc.initiative.coercion.stand": "Tenir bon [Volonté {value}]",
    "npc.initiative.coercion.defuse": "Tenter de désamorcer la pression [Persuasion {value}]",
    "npc.initiative.coercion.counter": "Menacer en retour [Intimidation {value}]",
    "npc.initiative.coercion.resist": "Se dégager [Combat {combat} / Force {strength}]",
    "npc.initiative.coercion.yield": "Céder sous la pression",
    "npc.initiative.coercion.resultTitle": "Pression après un refus",
    "npc.initiative.coercion.result.leave": "Vous répétez votre refus et passez à côté de {name} sans vous arrêter.\n\n— On en reparlera, lance la personne.\n\nVous ne répondez pas. La conversation est finie pour vous, même si l'autre n'a visiblement pas accepté votre décision. Vous avez pu partir.",
    "npc.initiative.coercion.result.defuseSuccess": "Vous maintenez votre refus sans chercher à blesser {name} en retour.\n\n— Je t'ai [[name|entendu|entendue]]. Je ne veux pas. Et je ne vais pas changer de réponse pour t'éviter d'être [[name|déçu|déçue]].\n\n[[name|Il|Elle]] respire bruyamment, puis se décale.\n\n— D'accord. Je vais m'arrêter là.\n\nLa pression cesse. Cela n'efface pas la manière dont elle a commencé.",
    "npc.initiative.coercion.result.defuseFailure": "Vous tentez de calmer {name}, mais chaque phrase est reprise comme une raison de discuter encore.\n\n— Alors explique-moi au moins pourquoi.\n— Je t'ai déjà dit non.\n— C'est pas une explication.\n\nVous mettez fin à la discussion et partez malgré les reproches. [[name|Il|Elle]] n'a pas obtenu votre accord.",
    "npc.initiative.coercion.result.counterSuccess": "Vous répondez à la menace par une menace. {name} s'arrête et recule d'un pas.\n\n— Bon. Je vois qu'on ne va pas se parler aujourd'hui.\n\nVous ne cherchez pas à prolonger l'affrontement. [[name|Il|Elle]] vous laisse passer, le visage fermé. Le rapport de force a changé ; la confiance, non.",
    "npc.initiative.coercion.result.counterFailure": "Vous menacez à votre tour. {name} ne recule pas.\n\n— Tu crois vraiment que ça me fait peur ?\n\nLes paroles deviennent plus dures. Pendant un instant, chacun semble attendre que l'autre fasse un geste. Vous finissez par vous séparer sans accord, avec plus de colère qu'au début.",
    "npc.initiative.coercion.result.resistSuccess": "Vous dégagez votre bras d'un mouvement sec. {name} avance d'un demi-pas, puis s'arrête.\n\n— Ne me touche plus.\n\n[[name|Il|Elle]] ne vous poursuit pas. Vous reculez jusqu'à pouvoir tourner le dos sans lui offrir une nouvelle prise, puis partez. Le contact imposé a cessé.",
    "npc.initiative.coercion.result.resistFailure": "Vous tentez de vous dégager, mais la prise tient et la lutte vous laisse [[player|blessé|blessée|avec une blessure]].\n\n— Arrête !\n\nVous finissez par arracher votre bras et sortir de portée de cette personne. Elle reste sur place. Bien après votre départ, vous êtes encore [[player|secoué|secouée|sous le choc]] par ce qui vient de se passer.",
    "npc.initiative.coercion.result.standSuccess": "Vous restez à votre place et répétez, distinctement :\n\n— J'ai dit non.\n\n{name} cherche une nouvelle réplique, puis détourne le regard.\n\n— Bon. J'ai compris.\n\n[[name|Il|Elle]] recule. La colère n'est pas partie, mais la pression cesse et vous pouvez vous éloigner.",
    "npc.initiative.coercion.result.standFailure": "Vous tenez bon, même si votre voix tremble.\n\n— Non. Je ne veux pas.\n\nLa réponse entraîne encore des reproches. Vous parvenez à partir, mais les paroles continuent de vous revenir alors que la rencontre est terminée. Vous n'avez pas cédé.",
    "npc.initiative.coercion.result.yield": "Vous finissez par acquiescer parce que vous craignez ce qui se produirait en continuant à refuser. Vous ne le souhaitiez pas.\n\nUne heure plus tard, vous êtes à l'écart. Vous vérifiez d'abord que la personne est partie. Ce qui a eu lieu n'était pas un accord libre ; la peur ne s'est pas dissipée.",
    "npc.memory.sexualBoundaryDefied": "votre refus de céder à ses pressions",
    "npc.memory.playerYieldedToCoercion": "la fois où la pression vous a fait céder",
    "npc.memory.sexualApproachDeclined": "l’invitation que vous avez refusée sans l’humilier",
    "npc.memory.dateAgreed": "le rendez-vous privé que vous avez accepté de partager",
    "npc.memory.hurt": "quelque chose que vous lui avez fait",
    "npc.memory.cruelJoke": "la plaisanterie cruelle faite à ses dépens",
    "npc.memory.insult": "l’insulte que vous lui avez lancée",
    "npc.memory.spatOn": "le moment où vous lui avez craché au visage",
    "npc.memory.intimidated": "la fois où vous avez essayé de lui faire peur pour obtenir ce que vous vouliez",
    "npc.memory.extorted": "les jetons que vous avez essayé de lui prendre par la force",
    "npc.memory.scammed": "l’escroquerie que vous avez tentée sur son dos",
    "npc.memory.targetedByRumor": "la rumeur que vous avez fait courir sur son compte",
    "npc.memory.pickpocketed": "votre main, surprise dans sa poche",
    "npc.memory.favorRefused": "le service que vous avez refusé d’honorer",
    "npc.memory.debtRefused": "la dette que vous avez ouvertement refusé de payer",
    "npc.memory.grudgeDismissed": "la fois où vous lui avez dit de passer à autre chose",
    "people.materialSigns": "Signes matériels",
    "npc.economy.sign.broke.plain": "Des reprises sur les reprises, une sangle remplacée par de la ficelle : les petits arrangements de quelqu’un qui commence à manquer de tout.",
    "npc.economy.sign.broke.appraisal": "Rien dans ce barda ne vaut grand-chose : tout est usé, gardé parce que ça sert encore. Vendre quoi que ce soit maintenant, ce serait se couper un bras.",
    "npc.economy.sign.broke.streetwise": "Les prix sont lus de loin, avant même de s’approcher des étals, et une main revient sans cesse tâter une poche à jetons presque vide.",
    "npc.economy.sign.broke.preservation": "Les emballages de ration ont été réutilisés trop souvent, et vous ne voyez ni gourde de réserve ni nourriture correctement stockée.",
    "npc.economy.sign.broke.crafting": "Les réparations sur ses bottes, son sac et ses outils sont des rafistolages d’urgence : juste assez pour continuer, pas assez pour tenir vraiment.",
    "npc.economy.sign.flush.plain": "Pour le Bastion, c’est presque du luxe : moins de réparations désespérées, un équipement plus propre, et aucune main crispée sur ce qui est à soi.",
    "npc.economy.sign.flush.appraisal": "Plusieurs des objets portés là sont plus beaux qu’il ne faut et vaudraient de vrais jetons à la revente. Ce n’est pas quelqu’un qui vit sur son dernier objet utile.",
    "npc.economy.sign.flush.streetwise": "Aucun coup d’œil inquiet aux prix en passant devant les étals, rien de ce réflexe qu’ont ceux qui comptent chaque jeton avant la nuit.",
    "npc.economy.sign.flush.preservation": "Sa nourriture et son eau sont conservées avec le soin de quelqu’un qui possède encore des réserves, pas seulement la prochaine bouchée.",
    "npc.economy.sign.flush.crafting": "Les réparations récentes tiennent avec de vraies attaches et du bon matériau, pas avec ce qu’on ramasse par terre. Ici, on a eu les moyens de choisir.",
    "npc.initiative.requestHelp.title": "Une demande discrète",
    "npc.initiative.requestHelp.scene": "{name} vous rejoint dans un passage où personne ne s'attarde.\n\n— Je vais te demander quelque chose d'assez humiliant.\n— Quoi ?\n— De l'aide. Je manque de quoi tenir en ce moment.\n\nLes mots sortent trop vite. Puis la personne recommence, plus calmement :\n\n— Je ne te demande pas de régler toute ma vie. Juste de me dépanner une fois. Tu peux me dire non.",
    "npc.initiative.requestHelp.scene.ordinary": "{name} vous rejoint dans un passage où personne ne s'attarde.\n\n— Je vais te demander quelque chose d'assez humiliant.\n— Quoi ?\n— De l'aide. Je manque de quoi tenir en ce moment.\n\nLes mots sortent trop vite. Puis la personne recommence, plus calmement :\n\n— Je ne te demande pas de régler toute ma vie. Juste de me dépanner une fois. Tu peux me dire non.",
    "npc.initiative.requestHelp.scene.sabotage": "{name} vous fait signe de vous arrêter à l'écart.\n\n— Depuis le sabotage, je cours après ce qui manque. Dès que je règle une chose, il en manque une autre.\n\nVous demandez ce qu'il faudrait.\n\n— De quoi passer les prochains jours. Je sais, ça n'explique pas comment on en est arrivés là.\n\n[[name|Il|Elle]] regarde derrière [[name|lui|elle]], puis ajoute :\n— Je ne veux pas que tout le monde vienne me demander de raconter ça encore une fois. Est-ce que tu peux m'aider ?",
    "npc.initiative.requestHelp.scene.burnerTribute": "{name} vous retient par un mot à mi-voix.\n\n— Le tribut des Brûleurs, tu sais bien... On a tous fait les comptes. Moi, les miens ne passent plus.\n\nVous demandez ce qui manque.\n\n— Ce dont j'ai besoin pour les jours qui viennent. Et ne me dis pas que j'aurais dû prévoir. Je l'ai déjà entendu.\n\n[[name|Il|Elle]] dénoue puis renoue une ficelle autour d'un paquet vide.\n\n— Si tu peux me dépanner, dis-le. Sinon, je chercherai ailleurs.",
    "npc.initiative.requestHelp.give.tokens": "Donner {amount} jeton(s)",
    "npc.initiative.requestHelp.give.food": "Donner une ration",
    "npc.initiative.requestHelp.give.water": "Donner une gourde d’eau",
    "npc.initiative.requestHelp.refuse": "Refuser",
    "npc.initiative.requestHelp.cannot": "Dire que vous ne pouvez rien céder",
    "npc.initiative.requestHelp.resultTitle": "Une dette sans registre",
    "npc.initiative.requestHelp.result.give": "Vous remettez {gift} à {name}. [[name|Il|Elle]] reste un moment à regarder ce qu'[[name|il|elle]] tient.\n\n— Merci. Je comptais sur une chance, pas sur une réponse si rapide.\n\nLe paquet est rangé avec précaution.\n\n— Je te rendrai quelque chose dès que je pourrai. Pas aujourd'hui, je préfère être [[name|clair|claire]].",
    "npc.initiative.requestHelp.result.refuse": "Vous refusez. {name} acquiesce presque immédiatement.\n\n— Oui. Je comprends.\n\n[[name|Il|Elle]] fait un pas pour partir, puis revient sur ses mots.\n\n— Enfin, non, j'aurais préféré une autre réponse. Mais je ne vais pas te faire la leçon.\n\n[[name|Il|Elle]] s'éloigne sans insister davantage.",
    "npc.initiative.requestHelp.result.unable": "Vous regardez ce qui vous reste. Il n'y a pas de quoi donner ce qui était demandé.\n\n{name} vous observe, puis secoue doucement la tête.\n\n— Ne vide pas ton sac pour me prouver que tu n'as rien.\n\nVous remettez vos affaires en place.",
    "npc.initiative.repayHelp.title": "Quelque chose rendu",
    "npc.initiative.repayHelp.scene": "{name} vient vers vous avec un petit paquet qu'on a visiblement ouvert et refermé plusieurs fois.\n\n— Tu te souviens quand tu m'as [[name|dépanné|dépannée]] ?\n— Oui.\n— J'avais dit que je ne l'oublierais pas.\n\n[[name|Il|Elle]] tourne le paquet dans ses mains.\n\n— Voilà. Je ne sais pas si c'est exactement ce que tu attendais. Mais j'aimerais pouvoir te rendre quelque chose sans attendre d'être à nouveau dans la panade.",
    "npc.initiative.repayHelp.accept": "Accepter ce qu’on vous rend",
    "npc.initiative.repayHelp.waive": "Lui dire de garder ça",
    "npc.initiative.repayHelp.resultTitle": "Remboursement",
    "npc.initiative.repayHelp.result.accept": "{name} vous remet {gift}. Vous acceptez.\n\n— Bon, souffle la personne. Je vais arrêter de faire ce calcul dans ma tête chaque fois que je te croise.\n\nUne poignée de main, puis un rire bref.\n\n— Et si on pouvait parler d'autre chose, la prochaine fois ?",
    "npc.initiative.repayHelp.result.waive": "Vous dites à {name} de garder ce qui était proposé.\n\n— Non, j'avais promis de te rendre...\n— Je sais. Mais garde-le.\n\n[[name|Il|Elle]] vous regarde longuement, puis range son paquet.\n\n— D'accord. Je vais essayer de ne pas transformer ça en une deuxième dette.",
    "npc.initiative.repayHelp.result.delayed": "{name} ouvre le paquet. Ce qui devait s'y trouver n'y est plus, ou ne peut plus être cédé.\n\n— Non. Attends. J'étais [[name|sûr|sûre]] de l'avoir mis là.\n\nVous attendez pendant qu'on retourne le contenu une deuxième fois.\n\n— Je suis [[name|désolé|désolée]]. Je reviendrai quand je pourrai réellement te rendre quelque chose.",

});

/* Runtime romance rendezvous. */
Object.assign(setup.translations.fr, {
    "romance.date.task.title": "Rendez-vous avec {name}",
    "romance.date.task.description": "Retrouvez {name} à {place} le {date} à {time}. Vous pouvez arriver jusqu’à une heure en avance.",
    "romance.date.scheduled": "« Pas entre deux portes, comme des voleurs. Un vrai rendez-vous. » {name} y a manifestement déjà réfléchi : {place}, le {date} à {time}. Le rendez-vous a été ajouté à vos tâches.",
    "romance.date.immediate": "« Un autre jour ? » {name} regarde le mur, le plafond, puis vous. « Ici, les gens qui remettent à demain, on les enterre avec leurs projets. »",
    "romance.date.scheduleFailed": "Vous avez tous les deux envie de vous revoir, mais aucun créneau convenable ne se dégage dans les prochains jours.",
    "romance.date.unavailable": "Cette situation ne peut pas devenir une rencontre intime.",
    "romance.date.meetAction": "Retrouver {name} pour votre rendez-vous",
    "romance.intimacy.title": "Rencontre intime — {name}",
    "romance.intimacy.note": "Une rencontre consentie entre adultes. Vous pouvez ralentir, changer de ton ou vous arrêter à tout moment.",
    "romance.intimacy.intro.immediate.1": "{name} n’a aucune patience pour un rendez-vous formel. Dès que vous trouvez un peu d’intimité, la distance entre vous disparaît vite.",
    "romance.intimacy.intro.immediate.2": "Il y a peu de cérémonie. Ce qui compte maintenant, c’est la manière dont vous vous lisez l’un l’autre à mesure que la rencontre devient plus intense.",
    "romance.intimacy.intro.planned.1": "Vous retrouvez {name} comme convenu. Pour une fois, aucun de vous n’a besoin de prétendre que cette rencontre est due au hasard.",
    "romance.intimacy.intro.planned.2": "La conversation ne reste pas innocente très longtemps. Lorsque vous trouvez enfin un peu d’intimité, la suite dépend de votre manière de gérer le moment.",
    "romance.intimacy.stage.opening": "Vous êtes assez proches pour que le prochain geste décide du ton de la rencontre.",
    "romance.intimacy.stage.close": "L’hésitation s’efface. Chaque réaction vous indique s’il vaut mieux mener, suivre ou changer de rythme.",
    "romance.intimacy.stage.rhythm": "Un rythme s’est installé entre vous. Les petits changements ont désormais beaucoup plus de poids.",
    "romance.intimacy.stage.intense": "La rencontre devient plus dure et plus intense. Plaisir, inconfort et confiance sont maintenant beaucoup plus proches.",
    "romance.intimacy.stage.check": "Vous ralentissez. Un souffle, un recul, une main qui revient vers vous : vous laissez la réponse venir avant de continuer.",
    "romance.intimacy.feedback.gentle": "Vous ralentissez et le corps en face se détend, se rapproche au lieu de se fermer.",
    "romance.intimacy.feedback.boundary": "C’était trop. Son corps se raidit et la limite est impossible à manquer.",
    "romance.intimacy.feedback.intense": "L’intensité plus forte provoque une réponse immédiate et enthousiaste.",
    "romance.intimacy.feedback.restless": "À force de ralentir, vous sentez l’impatience monter. La personne vous ramène vers quelque chose de plus direct.",
    "romance.intimacy.feedback.balanced": "La personne reste proche ; quand vous changez de rythme, son corps vous dit assez vite ce qui fonctionne et ce qui ne fonctionne pas.",
    "romance.intimacy.feedback.listening": "Vous lui laissez de l’espace pour guider le rythme. La tension retombe à mesure que vous vous adaptez.",
    "romance.intimacy.feedback.selfish": "Vous vous concentrez surtout sur vous-même. La personne remarque que ses réactions sont devenues secondaires.",
    "romance.intimacy.feedback.takeover": "Son impatience devient initiative ; la personne prend le contrôle et impose un rythme plus vigoureux.",
    "romance.intimacy.prompt": "Comment poursuivez-vous ?",
    "romance.intimacy.action.tender": "Rester doux et attentif",
    "romance.intimacy.action.listen": "Laisser l’autre guider le rythme",
    "romance.intimacy.action.balanced": "Prendre l’initiative en observant ses réactions",
    "romance.intimacy.action.rough": "Rendre la rencontre plus intense",
    "romance.intimacy.action.selfish": "Se concentrer sur son propre plaisir",
    "romance.intimacy.action.stop": "Arrêter la rencontre",
    "romance.intimacy.meter.tension": "Tension",
    "romance.intimacy.meter.partnerPleasure": "Son plaisir",
    "romance.intimacy.meter.arousal": "Excitation",
    "romance.intimacy.meter.pain": "Douleur",
    "romance.intimacy.meter.playerPleasure": "Votre plaisir",
    "romance.intimacy.tension.stressed": "Stressé",
    "romance.intimacy.tension.restless": "Impatient",
    "romance.intimacy.tension.calm": "Calme",
    "romance.intimacy.ended": "Rencontre terminée",
    "romance.intimacy.ending.shared": "Vous trouvez ensemble le rythme. Quand la rencontre s’achève, aucun de vous ne se presse de recréer la distance.",
    "romance.intimacy.ending.partner": "Vous trouvez ce qui lui convient. La personne termine la rencontre profondément satisfaite.",
    "romance.intimacy.ending.player": "Vous atteignez votre propre sommet en premier. Le moment reste intime, mais déséquilibré.",
    "romance.intimacy.ending.selfish": "Vous allez surtout chercher votre propre plaisir. Après, la personne se rhabille sans traîner et laisse revenir l’espace entre vous.",
    "romance.intimacy.ending.pain": "La douleur coupe net ce qui restait du plaisir. Vous vous arrêtez avant que la rencontre ne devienne autre chose.",
    "romance.intimacy.ending.boundary": "Son stress devient trop fort. La personne met fin à la rencontre.",
    "romance.intimacy.ending.angry": "La frustration devient ouvertement colérique et la rencontre se termine mal.",
    "romance.intimacy.ending.stop": "Vous vous arrêtez avant de franchir la limite. Personne n’essaie de négocier avec le non qui vient d’être posé.",
    "romance.intimacy.close": "Fermer"
});

/* v0.4.3: the same social reaction from a harsh or a gentle resident, see
 * setup.SocialActions.toneLine. Everyone else keeps the lines above. */
setup.SocialActions.TONE_LINES = setup.SocialActions.TONE_LINES || {};
setup.SocialActions.TONE_LINES.fr = {
    complimentGood: {
        hard: [
            "« Ouais. Je sais. » Puis un sourire de côté, qu'on croyait hors de votre vue.",
            "« Dis pas ça trop fort, on va croire que je suis aimable. » Le compliment est gardé quand même."
        ],
        soft: [
            "« C'est vrai ? » La main se pose sur votre bras, juste une seconde. « Tu sais, on me l'avait pas dit depuis longtemps. »",
            "« Merci. Et toi, on te le dit, des fois ? » La question est sérieuse. On attend la réponse."
        ]
    },
    complimentBad: {
        hard: [
            "« Garde ta pommade. J'ai pas de brûlure. »",
            "« La dernière personne qui m'a parlé comme ça voulait mes bottes. Tu veux quoi, toi ? »"
        ],
        soft: [
            "« C'est gentil. Mais tu le penses pas, et ça se voit. C'est pas grave, va. »",
            "Un sourire gêné, qui cherche où se poser. « Je sais jamais quoi répondre à ça. On peut faire comme si tu l'avais pas dit ? »"
        ]
    },
    friendlyGood: {
        hard: [
            "« Quoi ? » Puis, un ton plus bas : « Ah. Salut. J'ai cru que tu venais réclamer quelque chose. »",
            "Un coup de menton. De ce côté du Bastion, ça vaut une embrassade."
        ],
        soft: [
            "« Oh, bonjour ! Tu as mangé, au moins ? » La question vient avant tout le reste.",
            "Le salut vous est rendu des deux mains. Il y avait un bol dans l'une d'elles ; il en reste la moitié."
        ]
    },
    friendlyBad: {
        hard: [
            "« On se connaît ? Non. Alors range ta main. »",
            "Votre geste est regardé de haut en bas, comme une tache. « T'as fini ? »"
        ],
        soft: [
            "« Pardon. Pas aujourd'hui. C'est pas toi. » Peut-être un peu quand même.",
            "Un sourire s'excuse à votre place, puis on se tourne doucement vers autre chose."
        ]
    },
    hugGood: {
        hard: [
            "L'accolade ressemble à une prise de lutte. Deux claques dans le dos, à décoller un poumon. « Voilà. Va pas en faire une habitude. »",
            "« Si tu racontes ça à quelqu'un, je dis que tu pleurais. » Pourtant, ce n'est pas vous qui lâchez en dernier."
        ],
        soft: [
            "On vous serre comme on borde un enfant. « Là. Tu trembles. Tu savais que tu tremblais ? »",
            "La joue contre votre épaule, un long souffle. « Encore un peu. S'il te plaît. Personne regarde. »"
        ]
    },
    hugBad: {
        hard: [
            "« Tu me touches, je te casse un doigt. Choisis lequel. »",
            "Une paume à plat sur votre poitrine vous tient à distance. Elle y reste, le temps que vous compreniez."
        ],
        soft: [
            "« Non. Pardon, c'est pas contre toi. Je supporte pas qu'on me touche. » On vous offre un sourire à la place.",
            "Vos bras sont arrêtés à mi-chemin, sans brusquerie, et reposés là où ils étaient. « Je préfère qu'on se parle. »"
        ]
    },
    flirtGood: {
        hard: [
            "« Tu tournes autour depuis dix minutes. Viens-en au fait, tu me plais. »",
            "« T'as du cran. Ou t'es aveugle. » Le regard vous détaille sans se presser. « Dans les deux cas, continue. »"
        ],
        soft: [
            "« Oh. Tu... c'est à moi que tu parles ? » Un coup d'œil derrière soi, pour vérifier. Il n'y a personne d'autre.",
            "« Je vais dire une bêtise si je réponds tout de suite. » Les oreilles sont écarlates. « Mais oui. Moi aussi. »"
        ]
    },
    flirtBad: {
        hard: [
            "« Même contre une semaine de rations, non. » Un temps. « Deux semaines, non plus. »",
            "« Non. Et si tu recommences, je le dis plus fort, que tout le monde en profite. »"
        ],
        soft: [
            "« C'est gentil, vraiment. Mais je te mentirais, et tu mérites mieux qu'un mensonge. »",
            "« Non... pas comme ça. » Les doigts tordent un bout de manche. « Tu m'en veux pas ? »"
        ]
    },
    dateGood: {
        hard: [
            "« D'accord. Mais si tu es en retard, je m'en vais. Et je mange ta part. »",
            "« Un rendez-vous. Ici. T'as vu l'endroit ? » Un rire bref, rauque. « Oui. Bien sûr que oui. »"
        ],
        soft: [
            "« Oui ! » Trop vite, trop fort. Une main sur la bouche. « Enfin... oui. Volontiers. »",
            "« Je vais devoir trouver une chemise sans trou. » Un sourire. « Ou avec des trous bien placés. Oui, je viendrai. »"
        ]
    },
    dateBad: {
        hard: [
            "« Toi et moi ? » Le rire part tout seul, et il n'est pas gentil. « Non. Mais merci, j'en avais besoin. »",
            "« J'ai une soirée de libre par semaine. Je vais pas la gâcher. »"
        ],
        soft: [
            "« Tu as dû prendre ton courage à deux mains, pour demander. » Un silence. « C'est non. Je suis triste de te le dire. »",
            "« Reste plutôt quelqu'un avec qui je discute. J'en ai pas tant que ça. »"
        ]
    },
    kissGood: {
        hard: [
            "« Tais-toi et viens. » Une poignée de votre col, et la question est réglée.",
            "Le baiser cogne un peu les dents. « Aïe. » Un juron, un rire. « Recommence. Mieux que ça. »"
        ],
        soft: [
            "« Oui. » Une main se pose sur votre joue avant le baiser, comme pour s'assurer que vous êtes bien là.",
            "« Oui, je veux bien. » Le baiser a un goût de cendre et de soupe. Aucun de vous deux ne s'en plaint."
        ]
    },
    kissBad: {
        hard: [
            "« Recule. » Un seul mot. Vous reculez.",
            "« Non. T'as cru quoi ? Que j'avais dit bonjour, donc que c'était gagné ? »"
        ],
        soft: [
            "Deux doigts se posent sur vos lèvres pour vous arrêter. « Non. Pas ça. On était bien, là, à parler. »",
            "« Non. » La voix se brise un peu. « Ne le prends pas mal. Mais non. » Vous restez où vous êtes."
        ]
    },
    jokeGreat: {
        hard: [
            "Un aboiement de rire, un coup de poing dans votre épaule. « T'es con. » C'est visiblement un compliment. L'épaule en doute.",
            "« Putain, elle est bonne. Je la ressors demain, et je dirai qu'elle est de moi. »"
        ],
        soft: [
            "Le rire monte jusqu'aux larmes. « Arrête, j'ai mal au ventre. » On s'essuie les yeux d'un revers de poignet. « Merci. Ça faisait longtemps. »",
            "« Oh, c'est méchant ! » Et le fou rire repart de plus belle, une main sur votre bras pour ne pas tomber."
        ]
    },
    jokeFlat: {
        hard: [
            "« J'ai enterré des gens plus drôles que toi. »",
            "« Raconte-la aux gardes. Ils te mettront au trou, et on sera tranquilles. »"
        ],
        soft: [
            "« Attends, je vais comprendre. » Un effort sincère, le front plissé. « Non. Mais tu l'as bien racontée. »",
            "Un petit rire arrive, trop tard et un peu trop poli. « C'est l'intention qui compte. »"
        ]
    },
    jokeHurt: {
        hard: [
            "« Redis-la. » Le ton est très calme. « Vas-y. Redis-la en me regardant. » Vous ne la redites pas.",
            "« T'as de la chance que je sois de bonne humeur. » Rien, sur ce visage, ne ressemble à de la bonne humeur."
        ],
        soft: [
            "« Ah. » Les yeux se baissent. « Je pensais pas que tu me voyais comme ça. »",
            "Un hochement de tête, plusieurs fois, trop vite. « Non, non, c'est drôle. C'est moi. » Ce n'est pas drôle, et ce n'est pas sa faute."
        ]
    },
    badJokeOffended: {
        hard: [
            "« Répète. » Les manches remontent, l'une après l'autre. « J'entends mal de cette oreille. »",
            "« Un jour, quelqu'un te fera avaler ta langue. J'espère être au premier rang. »"
        ],
        soft: [
            "« Pourquoi tu dis des choses comme ça ? » Ce n'est même pas un reproche. On voudrait vraiment savoir.",
            "La bouche s'ouvre, se referme. « Je t'aimais bien, tu sais. » Au passé."
        ]
    },
    insult: {
        hard: [
            "« C'est tout ce que t'as ? Ma mère faisait mieux au petit déjeuner. »",
            "Un crachat atterrit à un doigt de vos pieds. « Et toi, t'es la merde que les Rondes laissent derrière elles. »"
        ],
        soft: [
            "Rien ne vient, d'abord. Puis : « Tu dois avoir une sale journée. » C'est dit sans ironie, et c'est difficile à encaisser.",
            "« D'accord. » Les mains cherchent quelque chose à ranger et ne trouvent rien. « D'accord. »"
        ]
    },
    spit: {
        hard: [
            "Le crachat est essuyé avec le pouce, puis le pouce essuyé sur votre manche. « Je te retrouverai. »",
            "« Bien. » Un sourire tout en dents. « Maintenant je sais où on en est. » Et l'on s'en va sans se retourner."
        ],
        soft: [
            "Les yeux se remplissent avant que la main ait fini d'essuyer. On s'éloigne vite, pour que vous n'en profitiez pas.",
            "« Je t'ai rien fait. » Une manche sur la joue, un pas, puis un autre. « Je t'ai jamais rien fait. »"
        ]
    },
    intimidateSuccess: {
        hard: [
            "« Ça va, ça va. » Les poings restent fermés, mais ils restent en bas. « Parle. Et vite, avant que je change d'avis. »",
            "Un ricanement qui sonne faux. « Tu gagnes. Aujourd'hui. Qu'est-ce que tu veux ? »"
        ],
        soft: [
            "« Pas la peine de faire ça. » Les mains tremblent. « Il suffisait de demander. Dis-moi ce que tu veux. »",
            "Les épaules se replient, comme sous une averse. « Oui. D'accord. Ce que tu veux. Mais crie pas. »"
        ]
    },
    intimidateFailure: {
        hard: [
            "« Approche. » Les doigts vous font signe, gentiment. « Non ? C'est bien ce que je pensais. »",
            "« J'ai eu plus peur de ma soupe, ce matin. »"
        ],
        soft: [
            "« Tu n'es pas comme ça. » Rien ne tremble dans la voix. « Et si tu l'es, c'est encore non. »",
            "La peur se voit. Les pieds, eux, ne bougent pas. « Non. Tu me fais de la peine, mais non. »"
        ]
    },
    extortSuccess: {
        hard: [
            "{amount} jetons claquent dans votre paume. « Dépense-les vite. On sait jamais ce qui peut t'arriver. »",
            "« {amount} jetons. Je les compte devant toi, pour qu'on soit d'accord sur ce que tu me dois. »"
        ],
        soft: [
            "{amount} jetons, encore tièdes d'avoir été tenus longtemps. « C'était pour manger. Mais prends. »",
            "« {amount} jetons. » Un filet de voix. « Si tu en as vraiment besoin, tant mieux. Sinon, j'espère que tu dormiras mal. »"
        ]
    },
    extortFailure: {
        hard: [
            "« Viens les chercher. » Les bras s'écartent, poches bien en vue. Vous n'y allez pas.",
            "« Tu rackettes au mauvais étage. Ici, c'est moi qui fais ça. »"
        ],
        soft: [
            "« Non. J'ai des gens qui comptent sur ces jetons. » Le menton tremble ; la réponse, pas du tout.",
            "« Si tu as faim, dis-le. Mais comme ça, tu n'auras rien. »"
        ]
    },
    scamFailure: {
        hard: [
            "« J'ai vendu la même histoire, il y a dix ans. La mienne tenait debout. »",
            "Un applaudissement, lent, trois fois. « Maintenant, dégage, avant que j'appelle quelqu'un qui rit moins que moi. »"
        ],
        soft: [
            "« J'aurais voulu te croire. » Les jetons retournent dans la bourse, un par un. « Vraiment. »",
            "« Tu mens mal. » C'est dit presque avec tendresse. « C'est plutôt bon signe, tu sais. »"
        ]
    },
    pickpocketFailure: {
        hard: [
            "Votre poignet est tordu avant que vous ayez touché le fond de la poche. « Tu la veux encore, cette main ? »",
            "« Trois ans que personne a osé. » Un sourire sans chaleur. « J'avais presque oublié comme c'est agréable de serrer. »"
        ],
        soft: [
            "Votre main est retirée de la poche, doucement, et rendue. « Tu pouvais demander. Maintenant, non. »",
            "Un sursaut, puis un regard qui fait plus mal qu'une gifle. « Oh. C'était toi. » On s'en va."
        ]
    },
    giftExcellent: {
        hard: [
            "« Tu veux que je pleure, c'est ça ? » Le cadeau disparaît vite, le visage se détourne plus vite encore. « Merci. Voilà. C'est dit. »",
            "« Le premier qui y touche, je lui casse les dents. » C'est sans doute le plus beau merci que vous aurez."
        ],
        soft: [
            "« Pour moi ? » Le cadeau est serré à deux mains contre la poitrine. « Je vais dormir avec, je te préviens. »",
            "« Tu t'es souvenu... » La phrase ne va pas plus loin. Un baiser rapide se pose sur votre joue, et la rougeur suit."
        ]
    },
    giftGood: {
        hard: [
            "« C'est quoi, le piège ? » L'objet est retourné dans tous les sens. « Y en a pas ? Bon. Je prends. »",
            "Un grognement. Après quelques secondes de réflexion : « Merci. » Le mot manque d'entraînement."
        ],
        soft: [
            "« Oh, fallait pas. Tu as si peu, toi aussi. » Mais les yeux brillent, et le cadeau est déjà adopté.",
            "« Je vais le partager, ça te dérange pas ? » On cherche déjà des yeux avec qui."
        ]
    },
    giftRejected: {
        hard: [
            "« On m'achète pas. Enfin, pas avec ça. »",
            "« Reprends ton machin avant que je le jette. »"
        ],
        soft: [
            "« Je peux pas accepter. » Vos doigts sont refermés sur le cadeau, avec soin. « Garde-le. Tu en auras besoin avant moi. »",
            "« Non, vraiment. Je ne saurais pas comment te le rendre, et ça m'empêcherait de dormir. »"
        ]
    },
    npcGift: {
        hard: [
            "« Prends {gift} avant que je change d'avis. Et dis pas merci, ça m'énerve. »",
            "Vous recevez {gift}, en pleine poitrine. « T'as l'air d'un cadavre. Ça fait mauvais genre, à côté de moi. »"
        ],
        soft: [
            "« J'ai pensé à toi. » Vous recevez {gift}, tiré d'une poche où cela attendait depuis un moment. « Dis pas non. »",
            "« Moi, j'ai ce qu'il me faut. » Ce n'est pas vrai, et ça s'entend. Vous recevez {gift} quand même."
        ]
    },
    npcGiftEmpty: {
        hard: [
            "« J'allais te filer quelque chose. » Les poches sont vides. Un juron. « Regarde pas, c'est humiliant. »",
            "« Pour une fois que j'ai envie d'être sympa, j'ai rien. Tu parles d'une vie. »"
        ],
        soft: [
            "« Attends, j'avais... » Toutes les poches y passent, deux fois. « Je l'ai déjà donné, je crois. Je suis bête. Demain. »",
            "« J'ai rien aujourd'hui. » Une main se pose sur la vôtre, à défaut. Elle est tiède. « Voilà. C'est tout ce que j'ai. »"
        ]
    },
    npcRacket: {
        hard: [
            "« {amount} jetons. J'ai passé une sale nuit, alors discute pas. » Une épaule vous barre déjà le passage.",
            "Un doigt tapote votre poche, là où ça tinte. « {amount} jetons. Tu vois, j'ai l'oreille musicale. »"
        ],
        soft: [
            "« J'ai besoin de {amount} jetons. » Le regard évite le vôtre. « Je demande pas. Je voudrais bien demander, mais là, je demande pas. »",
            "« {amount} jetons, et je te laisse. » La voix n'est pas faite pour ça. « Me regarde pas comme ça. S'il te plaît. Donne. »"
        ]
    },
    npcRacketPaid: {
        hard: [
            "Les {amount} jetons sautent une fois dans la paume, pour le poids. « T'es raisonnable. J'aime pas les gens raisonnables, mais ça m'arrange. »",
            "« {amount}. Le compte y est. » Un clin d'œil. « La prochaine fois, prépare-les d'avance, on gagnera du temps. »"
        ],
        soft: [
            "Les {amount} jetons sont pris un par un, comme s'ils brûlaient. « Je te demande pas de comprendre. »",
            "« Merci. » Le mot échappe, au milieu d'un racket. Les {amount} jetons disparaissent, et les joues sont rouges de honte."
        ]
    },
    npcRacketRefused: {
        hard: [
            "Un sifflement admiratif. « Non, hein ? » Un doigt compte vos dents, à distance. « Profites-en, tant qu'elles y sont toutes. »",
            "« T'as choisi. » Un crachat, à côté de votre botte. Très près. « Je note tout, moi. »"
        ],
        soft: [
            "« D'accord. » Un soulagement passe, vite caché. « D'accord. Oublie ce que j'ai dit. »",
            "La main retombe. « Je sais même pas ce que j'aurais fait, si tu avais dit oui. » Vous gardez vos jetons."
        ]
    },
    npcScam: {
        hard: [
            "« Permis officiel. {amount} jetons. » Un pouce cache le tampon. « Pose pas de questions, tu vas me vexer. »",
            "« {amount} jetons, le permis. Tu peux aussi t'en passer. Les gardes adorent les gens qui s'en passent. »"
        ],
        soft: [
            "« C'est un permis. Enfin, ça aide. » Le mot est choisi avec soin. « {amount} jetons. Pour toi, je fais un prix. »",
            "« Je voudrais pas qu'il t'arrive des ennuis. » Un permis apparaît, tenu un peu trop loin de vos yeux. « {amount} jetons, et je dors tranquille. »"
        ]
    },
    npcIntimidation: {
        hard: [
            "« Tu sais ce que j'aime, chez toi ? » Un silence. « Moi non plus. Alors marche droit. »",
            "On époussette votre épaule, lentement, comme on prépare un costume pour un enterrement. « Fais attention à toi. »"
        ],
        soft: [
            "« Je suis pas quelqu'un de méchant. » Les mains tremblent un peu. « Fais pas en sorte que je le devienne. »",
            "« J'ai eu de la patience, longtemps, avec tout le monde. » Très doucement. « C'est fini. Je voulais que tu l'apprennes par moi. »"
        ]
    },
    npcRumor: {
        hard: [
            "« J'ai trois versions de ton histoire. Dans la meilleure, tu voles un mort. » Le sourire s'élargit. « On commence par laquelle ? »",
            "« Une phrase à la file des rations, et demain on te crache dans la soupe. Une seule phrase. J'hésite sur les mots. »"
        ],
        soft: [
            "« On m'a posé des questions sur toi. » Un ourlet est tripoté. « J'ai rien répondu. Pour l'instant. J'aimerais avoir une raison de continuer. »",
            "« J'aime pas raconter des choses sur les gens. » Un soupir navré. « Mais quand on me fait du mal, je parle. C'est plus fort que moi. »"
        ]
    },
    npcCounterSuccess: {
        hard: [
            "Les narines se pincent, les poings se ferment, se rouvrent. « Toi, on se recroisera quand il fera noir. » Et un pas en arrière.",
            "« Ho, ho. » Les mains se lèvent, faussement amusées. « Ça mord. » Mais l'on recule bel et bien."
        ],
        soft: [
            "Le courage emprunté s'en va d'un coup. « Pardon. Pardon. Je sais pas ce qui m'a pris. »",
            "« Fais-moi pas de mal. » Un bras s'est levé devant le visage, par habitude. Ce n'est pas vous qui avez donné cette habitude-là."
        ]
    },
    npcCounterFailure: {
        hard: [
            "« Refais-la, en plus grave. » Un doigt vous corrige la posture. « Et le dos droit, quand tu menaces les gens. »",
            "Le rire est franc, presque chaleureux. « Oh, ça m'a fait du bien. Tu reviens quand tu veux. »"
        ],
        soft: [
            "« Tu vois, toi aussi, tu fais semblant. » La voix est douce, et rien ne recule. « Moi, au moins, j'ai une raison. »",
            "Un battement de cils, c'est tout. « On m'a déjà dit pire. À la maison. » Vous ne trouvez rien à répondre."
        ]
    }
};
