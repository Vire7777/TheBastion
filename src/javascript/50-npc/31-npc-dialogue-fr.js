"use strict";

/* Npc Dialogue — FR. */

setup.NPC = setup.NPC || {};
setup.NPC.CONVERSATION_LINES = setup.NPC.CONVERSATION_LINES || {};

setup.NPC.CONVERSATION_LINES.fr = {
    openingRejecting: [
        "« Quoi ? » Et rien d'autre. À vous de trouver par où commencer.",
        "Le regard se pose sur vous, se détourne exprès, puis revient faute de mieux. « Oui ? »",
        "« Fais vite. » Pas de bonjour avant.",
        "« C'est pour quoi ? Que je sache à quel moment soupirer. »",
        "Un pas en arrière, pour garder ses distances. « Tu me veux quoi ? »",
        "« Tu tombes mal. » Un silence. « Bon. Dis quand même. »",
        "Un mouvement du menton vous invite à parler. Le reste du visage ne fait aucun effort.",
        "« Dis ce que t'as à dire. » Les bras se croisent.",
        "« Si tu vends quelque chose, j'ai déjà tous les regrets qu'il me faut. »",
        "Le soupir vient avant votre première phrase. « Vas-y. »",
        "« J'ai pas trop envie de parler. » Mais ses pieds ne bougent pas.",
        "Un doigt se lève. « Pas de grand discours. »",
        "« Pas si près. » Il faut reculer d'un pas avant d'avoir droit à la suite.",
        "« Ah. Une conversation. Il manquait plus que ça. » Un geste sec de la main vous invite quand même à commencer.",
        "Un regard vous détaille des bottes jusqu'au visage, sans se presser. « Qu'est-ce qu'il y a ? »",
        "« Je t'entends. » Le visage n'en dit pas davantage.",
        "« On va faire simple. Tu veux quoi ? »",
        "« C'est pas le moment... Enfin, si c'est important, parle. »",
        "La bouche s'ouvre pour vous renvoyer, puis se referme. « Bon. Je t'écoute. »",
        "Un silence assez long pour vous faire hésiter. « Tu allais dire quelque chose ? »"
    ],
    openingWary: [
        "« Tu voulais me demander quelque chose ? » Pas encore de sourire. Peut-être plus tard.",
        "Un signe de tête. On vous laisse choisir les premiers mots.",
        "Un coup d'œil derrière vous, puis de chaque côté, avant de répondre. « Oui ? »",
        "« Je t'écoute. Je promets pas d'approuver. »",
        "« Oui ? » Le ton attend une explication, pas des excuses.",
        "Rien n'est dit pour vous aider. On attend, simplement, que vous commenciez.",
        "« Vas-y. Je te dirai si je peux répondre. »",
        "« C'est à moi que tu parles ? » Pas d'ironie : on ne doit pas venir lui parler souvent.",
        "« C'est gratuit, la question ? » Un demi-sourire essaie la plaisanterie avant de se retirer.",
        "Le regard s'arrête sur vous. « Qu'est-ce qui t'amène ? »",
        "« Je parle pas beaucoup. » Une petite pause. « Ça veut pas dire que je t'écoute pas. »",
        "« Bonjour. » Le sourire reste prudent, mais il est là.",
        "« Si tu as quelque chose à dire, dis-le. »",
        "« Pas si fort. » Un pas vers vous, juste assez pour entendre, pas un de plus.",
        "Le premier regard vous traverse sans vous voir. Le deuxième s'arrête. « Pardon. Tu disais ? »",
        "« J'espère que tu veux pas mon avis, il sert jamais à rien. » Ce qui n'empêche pas d'attendre votre question.",
        "Un quart de tour vers vous, pas plus. « Oui ? »",
        "« On peut parler. » Le ton ne promet rien de plus.",
        "« Attends, je pensais à autre chose. Vas-y, maintenant. »",
        "Un regard sur votre visage, un autre sur vos mains. Puis : « Je t'écoute. »"
    ],
    openingAcceptable: [
        "« Ah, bonjour. » Un pas de côté, pour vous faire une place.",
        "« Viens. Qu'est-ce que tu racontes ? » Le sourire est là d'avance, même si les nouvelles sont mauvaises.",
        "« Tu tombes bien. J'étais en train de réfléchir, ça devenait dangereux. »",
        "Un petit sourire, puis un signe pour vous laisser commencer.",
        "« Salut. Tu voulais me parler ? » Ce qu'il y avait dans ses mains est posé de côté.",
        "« Ça va ? » C'est sorti tout seul. « Enfin, pardon, je te laisse parler. »",
        "« J'ai un peu de bonne humeur. Profite, je garantis pas le stock. »",
        "« Oui, vas-y. » Tout le corps se tourne vers vous.",
        "On vous repère de loin. Une hésitation, puis un signe de la main, avant même que vous ayez dit un mot.",
        "« Je t'écoute. » Pas un regard par-dessus votre épaule pour chercher mieux.",
        "« C'est bien que tu viennes parler. » La phrase semble l'étonner un peu, une fois dite.",
        "« Une question facile, pour commencer ? Je voudrais faire bonne impression. »",
        "Vous approchez, et un visage se lève vers vous. « Bonjour. Qu'est-ce qu'il te faut ? » Pas l'air d'une corvée.",
        "Un sourire rapide, presque aussitôt caché. « Oui ? »",
        "« J'ai un moment, là. Vas-y, parle. »",
        "« Hé ! » On vous fait une place, puis on attend de savoir ce qui vous amène.",
        "« Rien de grave, j'espère ? » Le sourire arrive quand même, un peu en avance.",
        "« Viens, on va peut-être résoudre tous nos problèmes en discutant. Ou au moins les rendre plus intéressants. »",
        "Les mains s'arrêtent sur ce qu'elles faisaient. « Oui, oui, je suis là. »",
        "« Qu'est-ce qu'il y a ? » Et la question attend vraiment une réponse."
    ],
    nameFull: [
        "Je m'appelle {fullName}.",
        "{fullName}. Et toi, comment je t'appelle ?",
        "{fullName}. Voilà.",
        "{fullName}. Maintenant, dis-moi ce qui t'amène.",
        "{fullName}. Le nom est gratuit. Pour le reste, on verra.",
        "Mon nom ? {fullName}.",
        "{fullName}. Pourquoi, quelqu'un t'a parlé de moi ?",
        "{fullName}. Ça fera une chose de moins à demander la prochaine fois.",
        "Tu peux m'appeler {fullName}.",
        "{fullName}. J'essaierai de me souvenir du tien aussi. Je promets rien.",
        "{fullName}. Pas besoin de le chuchoter.",
        "C'est {fullName}.",
        "{fullName}. Ah, c'était juste ça que tu voulais savoir ?",
        "{fullName}. Tu vas en faire quoi, de mon nom ?",
        "{fullName}. On va commencer par ça.",
        "{fullName}. Tu vois, une réponse facile. Profites-en.",
        "Moi, c'est {fullName}.",
        "{fullName}. Tu voulais le nom entier, le voilà.",
        "{fullName}. C'est mieux que de se faire des signes sans savoir qui on salue.",
        "{fullName}. C'est tout ce que t'auras pour aujourd'hui."
    ],
    nameFirst: [
        "{firstName}.",
        "{firstName}. Je préfère m'en tenir là.",
        "Appelle-moi {firstName}. Et toi ?",
        "Le prénom suffira : {firstName}.",
        "{firstName}. Le reste t'apprendrait pas grand-chose.",
        "{firstName}. Le nom entier, c'est vraiment nécessaire ?",
        "Mon prénom, c'est {firstName}.",
        "Pour l'instant, tu peux m'appeler {firstName}.",
        "{firstName}. C'est déjà un début, non ?",
        "{firstName}. Le nom de famille, je le garde.",
        "{firstName}. Une information à la fois, tu vas te faire mal à la tête.",
        "Juste {firstName}, s'il te plaît.",
        "{firstName}. Tu n'as pas besoin de l'écrire quelque part, hein ?",
        "C'est {firstName}, mon prénom.",
        "{firstName}. Le reste me regarde.",
        "{firstName}. On n'est pas obligés de tout se dire tout de suite.",
        "{firstName}. Pour m'appeler, ça fera l'affaire.",
        "Mon prénom, je veux bien : {firstName}.",
        "{firstName}. C'est pas contre toi, je fais attention.",
        "Retiens {firstName}. Ça suffira."
    ],
    workFull: [
        "Ici, je suis {job}.",
        "{job}. Ça t'intéresse, ou tu demandes pour faire connaissance ?",
        "{job}. J'ai pas grand-chose de plus à raconter là-dessus.",
        "{job}. La version courte. La longue est plus fatigante.",
        "{job}. Tu as une question précise ?",
        "{job}. Pourquoi ? On t'a dit quelque chose sur mon travail ?",
        "Je travaille comme {job}.",
        "Je suis {job}. Si t'as des questions, vas-y. Je promets pas de bien expliquer, mais j'essaie.",
        "{job}. Il paraît que le travail fait du bien. Je continue de vérifier.",
        "{job}. Quand j'en parle, j'ai l'impression d'y être encore.",
        "{job}. Et toi, tu fais quoi, ici ?",
        "{job}. C'est ce que je fais ici.",
        "{job}. Tu connais un peu le métier ?",
        "{job}. Oui, c'est moins impressionnant une fois dit à voix haute.",
        "{job}. J'essaie de faire ça correctement. Après, ce que les gens en pensent...",
        "Le travail de {job}. Parlons d'autre chose après, d'accord ?",
        "{job}, pour répondre à ta question.",
        "{job}. Je ne vais pas t'en faire un grand discours.",
        "{job}. C'est plus facile de montrer que d'expliquer, mais je peux essayer.",
        "{job}. Ne prends pas cet air-là, il faut bien que quelqu'un s'en charge."
    ],
    workVague: [
        "Je fais ma part.",
        "Le travail, je le laisse au travail.",
        "Je déplace des choses lourdes d'un endroit où elles servent à rien vers un autre où elles servent à rien non plus.",
        "Je ne donne pas les détails.",
        "Oh, rien de passionnant, crois-moi. Parle-moi plutôt d'autre chose.",
        "Pourquoi tu veux savoir où je travaille ?",
        "Ce qu'on me donne le matin. Ça change. La paie, non.",
        "Pas loin d'ici. Pas assez loin, certains jours.",
        "Tu veux vraiment parler boulot ? Tant qu'on y est, parlons de la Liste.",
        "Ce que je fais ne te regarde pas pour le moment.",
        "C'est juste une question comme ça, ou il y a une raison ?",
        "On en parlera peut-être quand on se connaîtra mieux.",
        "J'ai pas envie qu'on me résume à mon boulot.",
        "Je répare ce que les autres cassent. Il y a toujours de quoi faire.",
        "Assez pour me casser le dos. Pas assez pour me nourrir.",
        "Pas de questions là-dessus.",
        "Je n'aime pas qu'on sache trop facilement où me trouver.",
        "Je me lève avant la cloche et je rentre après. Le reste, ça compte pas.",
        "Je peux te parler sans te raconter toute mon affaire, non ?",
        "Je vais rester vague, si ça ne te dérange pas."
    ],
    wellbeingPositive: [
        "Plutôt bien, là.",
        "Ça va. Et ça me fait plaisir que tu demandes.",
        "Je pourrais me plaindre, mais il faudrait inventer un peu.",
        "Bien. J'ai dormi d'une traite. Ça m'arrive pas souvent.",
        "Bien, oui. J'hésite toujours à le dire trop fort.",
        "Ça va. On m'a payé en entier, pour une fois.",
        "J'ai envie de parler, pour une fois. Tu tombes bien.",
        "Je trouve même les gens supportables. C'est dire.",
        "J'ai mangé chaud ce matin. Ça aide.",
        "Pas mal. On peut laisser la réponse comme ça ?",
        "Bien. Toi aussi, j'espère ?",
        "Ça va. J'essaie de pas gâcher ça en pensant à tout ce qui pourrait arriver.",
        "Pour l'instant, je n'ai pas envie de mordre. C'est mon critère.",
        "Bien. Tant que ça dure, j'en profite.",
        "Ça va. Mon dos m'a laissé tranquille toute la matinée.",
        "Je me sens bien. Ça rend les conversations plus faciles, tu trouves pas ?",
        "Ça va mieux que ce que ma tête laisse croire.",
        "Si je dis « bien », tu vas me demander ce que je cache ?",
        "Tranquille. Si je regarde de trop près, ça va s'envoler.",
        "Franchement ? Bien. Je te souhaite la même chose."
    ],
    wellbeingNeutral: [
        "Ça va. Pas beaucoup plus à dire.",
        "Comme ci, comme ça. Et toi ?",
        "Tu veux une note ? Je sais même pas sur combien.",
        "Ça va. Le travail, la soupe, le lit. Rien de neuf.",
        "Rien qui m'empêche de bosser. Ça me suffit.",
        "J'allais dire « ça va ». Maintenant que tu demandes, je réfléchis.",
        "Il y a pire. Il y a mieux aussi, j'imagine.",
        "Pas de grande nouvelle. Ça empêche pas de bavarder.",
        "Je cherche une réponse originale, mais non : ça va.",
        "J'ai mal dormi. Les voisins, encore. À part ça, rien.",
        "Ça va. J'attends la paie de la semaine, comme tout le monde.",
        "Ça tient. C'est déjà quelque chose.",
        "Ça va assez bien pour écouter ta réponse. Et toi, alors ?",
        "J'ai fait la queue une heure pour un savon. Tu veux vraiment savoir le reste ?",
        "Je vais dire que ça va. C'est pas un mensonge, juste pas très précis.",
        "J'ai pas très envie de faire le bilan.",
        "Je fais avec.",
        "Ça va pour le moment. Je ne réponds pas de demain.",
        "Je n'ai rien de bien passionnant à raconter. Tu peux rester quand même.",
        "Je vais te répondre simplement : pas mal."
    ],
    wellbeingLow: [
        "Pas très bien. J'ai pas envie de détailler.",
        "Pas fort. Reste un peu, si tu as le temps.",
        "C'est une de ces fois où j'aimerais qu'on me pose une autre question.",
        "J'ai peur que ça se voie. Apparemment, oui.",
        "Mal. Je vais pas te dire le contraire par politesse.",
        "Je tiens debout. Prends ça comme réponse.",
        "Merci de demander. Je n'ai pas une réponse très agréable, mais merci.",
        "Tout me demande un effort. Même expliquer ça.",
        "J'aimerais répondre « ça va » sans me demander si tu me crois.",
        "J'ai pas mangé depuis hier. Je dis pas ça pour que tu m'aides. Tu demandais.",
        "J'ai besoin qu'on me laisse souffler.",
        "On peut parler d'autre chose ? Ça m'aiderait peut-être plus.",
        "J'ai pas beaucoup de forces pour parler, aujourd'hui.",
        "T'as pas besoin de trouver quoi dire. Moi non plus, j'y arrive pas.",
        "Pas bien. Je sais que c'est une petite réponse pour une grande question.",
        "Ta présence me gêne pas. Faut juste pas attendre beaucoup de moi.",
        "J'aimerais qu'on ne me dise pas que ça va passer. Pas maintenant.",
        "Je fais une chose à la fois. La soupe, puis la journée, puis on verra.",
        "Ne prends pas mon silence pour de la mauvaise volonté.",
        "Je préfère rester un moment sans parler."
    ],
    wellbeingTense: [
        "Je pense à trop de choses en même temps. Aucune ne veut attendre son tour.",
        "J'ai du mal à décrocher.",
        "On m'a promis une place, et maintenant plus personne en parle. Je surveille.",
        "Tu peux répéter ? Je te regardais sans écouter. Pardon.",
        "Ma tête travaille. Je ne sais pas si j'approuve ses résultats.",
        "J'attends une réponse du Conseil. Ça fait trois jours. Je dors mal.",
        "C'est comme avant la Liste, tu vois ? Sauf que je sais même pas ce que j'attends.",
        "J'ai pas très envie qu'on me demande de m'expliquer.",
        "Je t'écoute, mais va au plus simple.",
        "J'essaie de faire attention à ce que tu dis. Si je te fais répéter, c'est pas contre toi.",
        "Ça irait mieux si mes pensées arrêtaient de se couper la parole.",
        "Je ne tiens pas vraiment en place.",
        "Je voudrais te dire que je me fais des idées. Ce serait rassurant.",
        "On peut faire court ?",
        "Je regarde les choses en face. C'est pas un plaisir.",
        "Tu as peut-être un sujet qui me changerait les idées ?",
        "Je m'écoute trop penser. Ça tourne en rond.",
        "J'arrive pas à poser les choses. Elles reviennent toutes seules.",
        "Je pourrais te faire une liste de mes préoccupations. Tu as de quoi t'asseoir ?",
        "Je garde mes raisons pour moi. L'humeur, elle, se voit."
    ],
    wellbeingGuarded: [
        "Ça va. C'est tout ce que je veux dire.",
        "Pourquoi ça t'intéresse ?",
        "Tu demandes par gentillesse, ou tu cherches quelque chose ?",
        "La réponse polie, c'est « bien ». Garde celle-là.",
        "Je préfère ne pas répondre.",
        "Ce n'est pas une conversation que j'ai envie d'avoir.",
        "Mes soucis, c'est pas tes affaires.",
        "Moins je raconte, moins j'ai à me demander où ça va finir.",
        "Tu fais le tour des humeurs ? Pour la mienne, coche « rien à dire ».",
        "Ça va. Tu cherches quelqu'un en particulier ?",
        "Il y a des choses que je garde pour moi. Ça en fait partie.",
        "On laisse ça de côté.",
        "J'aime pas que ça se lise sur ma figure, que ça aille ou pas.",
        "Ça dépendra peut-être de la longueur de cette conversation.",
        "Demande à qui t'envoie. Moi, ça va.",
        "Pas besoin de tout savoir.",
        "Je n'ai pas demandé qu'on s'occupe de mon humeur.",
        "Je vais garder mes raisons. C'est plus simple.",
        "Tu accepterais une absence de réponse ? C'est celle que j'ai sous la main.",
        "J'ai entendu la question. Je la laisse là."
    ],
    smallTalkWarm: [
        "« Tu préfères les gens qui parlent trop ou ceux qui disent rien ? Attention, je me vexe dans les deux cas. » Le sourire gâche un peu l'effet.",
        "La personne se lance dans une explication, s'arrête et rit. « Non, j'ai perdu le fil. Fais comme si c'était très intelligent. »",
        "Vous partez de rien, la meilleure façon de couper une ration en deux, et finissez par en débattre avec un sérieux ridicule. Personne n'a envie d'arrêter.",
        "« Tu as vu le gamin qui distribue les rations ? Il compte sur ses doigts, et il se trompe toujours en notre faveur. Faut pas le dire. »",
        "« J'aime bien parler de choses inutiles. Au moins, là, personne me demande de réussir. »",
        "« Imagine qu'on puisse choisir le menu. Tu demanderais quoi ? Et ne dis pas « quelque chose de bon », j'y ai déjà pensé. »",
        "Une objection se lit sur son visage, mais on vous laisse finir. « Bon. Maintenant attends, parce que là, je suis pas d'accord. »",
        "« Je parle trop ? » Pas le temps de répondre : « C'est bon signe, va. D'habitude, je sais jamais quoi dire. »",
        "Vous riez tous les deux d'un détail idiot. « Faudrait qu'on parle de choses sérieuses. » Personne ne s'y met.",
        "« Là, tu te trompes. » Sans méchanceté. Suit une explication, puis un silence qui attend votre réponse.",
        "« Ce matin, il y avait un trou dans la file aux rations. Personne osait avancer. On a fini par rire, tous ensemble, comme des idiots. »",
        "« On devrait avoir des réponses toutes faites. Ça gagnerait du temps. » Une voix de crieur public : « Tout va mal, sauf quand ça va. »",
        "« Tu te souviens de ce que tu m'as dit, la dernière fois ? J'y ai repensé. Tu avais raison, et ça m'agace. »",
        "Vous vous disputez gentiment pour savoir si la soupe de mardi était pire que celle de jeudi. Personne ne cède.",
        "Une excuse commence, pour une remarque maladroite, et s'arrête net devant votre sourire. « Bon. Je me faisais des idées. »",
        "« Continue, je t'écoute. » Cette fois, la phrase n'est pas une manière polie de penser à autre chose.",
        "Un argument s'emmêle tellement que les mains finissent par se lever. « D'accord, je me comprends plus moi-même. Tu gagnes, mais par abandon. »",
        "« Raconte-moi ta journée. Pas la version polie. Celle avec les gens pénibles. »",
        "« Je préfère quand on se parle comme ça. Sans chercher ce qu'il y a derrière chaque mot. »",
        "Un sujet s'épuise, un autre arrive tout seul. Le Bourdon gronde toujours quelque part en dessous ; pour une fois, vous ne l'entendez presque plus."
    ],
    smallTalkReserved: [
        "« Oui. Je vois ce que tu veux dire. » Rien de plus, mais ses yeux restent sur vous.",
        "Quelques phrases sur les rations de la semaine, la cendre qui retombe. Ni malaise, ni grande complicité.",
        "« Ah, tu me demandes mon avis ? Je croyais que tu racontais. » Un temps de réflexion, et la réponse est honnête.",
        "« On parle du temps ? Il faudrait commencer par se mettre d'accord sur ce qu'on appelle du beau temps ici. »",
        "« Les gardes ont changé d'horaire à la porte. Je dis ça, je dis rien. » Un haussement d'épaules, et la conversation s'arrête là.",
        "« J'ai pas vraiment d'avis là-dessus. » Le sujet tourne court, mais on ne vous tourne pas le dos.",
        "« Je sais pas quoi te répondre. Mais je peux écouter. » Et c'est ce qui se passe, sans une interruption.",
        "Vous parlez un moment de la fuite près des citernes : qui l'a vue, qui devrait la réparer. Personne, évidemment.",
        "« Je parle pas beaucoup. Ça veut pas dire que je trouve ce que tu dis idiot. »",
        "Une remarque commence, se reprend, se perd en route. « Enfin. Tu vois ce que je veux dire. »",
        "« Au moins, pour l'instant, personne n'essaie de vendre quelque chose à l'autre. » Un petit sourire, pas davantage.",
        "Vous restez sur des sujets sans danger : la soupe, le froid, la file aux rations. Le reste attendra.",
        "« Et toi, t'en penses quoi ? » Pas de piège : la question attend juste une réponse.",
        "« Le vieux du troisième tousse plus fort, ces temps-ci. On l'entend à travers le mur. » Un hochement de tête, et puis plus rien.",
        "« C'est pas un sujet qui me passionne, mais raconte. » La voix est plus accueillante que les mots.",
        "Un silence. « Je cherche quoi dire après ça. Je trouve pas. » Ça vous fait sourire tous les deux, et le silence pèse moins.",
        "« C'est une façon de voir. Y en a sûrement d'autres, mais j'ai pas la force de te contredire. »",
        "Vous échangez le prix du pain de mycélium, les tours de garde, l'heure de la soupe. Rien de personnel, et ça convient à tout le monde.",
        "« J'avais pas pensé à ça. » Ça travaille quelques secondes derrière son front, puis le sujet change.",
        "« On a fait le tour, non ? » Difficile de savoir si c'est une façon de vous congédier."
    ],
    smallTalkCold: [
        "« Tu attends quoi, comme réponse ? » Les yeux sont déjà ailleurs.",
        "« La soupe ? Comme d'habitude. Le temps ? Comme d'habitude. Autre chose ? »",
        "« Tu as besoin d'un avis, ou d'un public ? »",
        "Des réponses, oui. Des questions en retour, jamais. C'est toujours à vous de relancer.",
        "« Tu veux en venir où, là ? » Même parler de la cendre semble suspect, dans votre bouche.",
        "« J'ai pas envie de discuter. Avec personne, si ça peut te consoler. »",
        "« Oui. Non. Peut-être. » Les mots changent, l'effort reste le même.",
        "« Y a des sujets qu'on peut très bien garder pour jamais. »",
        "Le regard suit quelqu'un de l'autre côté de la place, pas vous. « Hm ? Oui. Sûrement. »",
        "« Tu poses beaucoup de questions, toi. » Et ça ne sonne pas comme un compliment.",
        "« On va pas se forcer, d'accord ? » Le reste, à vous de le comprendre.",
        "Vous attendez une question en retour. Elle ne vient pas.",
        "« Tu veux mon avis honnête ? Change de sujet. Ou de personne. »",
        "« Tu bloques le passage. » Pas méchant. Juste vrai.",
        "« Je préfère me taire. Tu retiendrais de travers. »",
        "« T'as entendu ? J'ai rien à ajouter. »",
        "« J'ai une file d'attente qui m'attend. Tu veux la faire à ma place ? Non ? Alors. »",
        "« On fait une pause ? Tu as le droit de dire oui. »",
        "Un désaccord de rien du tout, et le ton se durcit. Vous laissez tomber.",
        "« Bon. J'ai écouté. » Visiblement, c'est déjà beaucoup demander."
    ],
    refusalPolite: [
        "Je préfère ne pas répondre.",
        "Merci de demander. Je vais quand même garder ça pour moi.",
        "Pas cette fois.",
        "Ça me met mal à l'aise, d'en parler. Tu veux bien laisser ça ?",
        "Je vais te dire non, sans tourner autour.",
        "Je vais faire court. Non, mais poliment.",
        "La dernière fois que j'en ai parlé, ça a fait le tour de la file aux rations. Alors non.",
        "Je veux bien discuter avec toi. Pas de ça.",
        "Pas ici. Trop d'oreilles.",
        "Le prends pas mal, hein. C'est non, mais c'est pas contre toi.",
        "Ça, je le garde. Excuse-moi.",
        "Je n'ai pas de belle explication. Juste un non, en assez bon état.",
        "Restons-en là, s'il te plaît.",
        "Autant te le dire tout de suite : t'auras pas de réponse.",
        "Non. On peut parler d'autre chose.",
        "Si je commence, je vais en dire trop. Je me connais.",
        "Demande-moi plutôt le prix du pain. Ça, je peux répondre.",
        "Et cherche pas un oui caché là-dessous. Y en a pas.",
        "Pas la peine de reformuler. J'en parle pas, c'est tout.",
        "Je vois bien ce que tu demandes. Je vais quand même me taire, si ça t'ennuie pas."
    ],
    refusalHarsh: [
        "Non. N'insiste pas.",
        "C'est une question ou tu vérifies combien de patience il me reste ?",
        "Garde ta curiosité pour quelqu'un d'autre.",
        "Ça ne te regarde pas.",
        "Je te donne rien que tu puisses retourner contre moi.",
        "Tu n'as pas besoin d'une explication pour me laisser tranquille.",
        "Une excellente question. Pose-la loin de moi.",
        "Tu poses la même question que l'inspecteur, la semaine dernière. Il a eu la même réponse.",
        "Va demander aux gardes, ils adorent répondre.",
        "Je ne te dois pas de réponse.",
        "Je ne sais pas à qui tu répètes les choses. Ça me suffit pour me taire.",
        "Tu peux demander avec d'autres mots. Tu obtiendras le même non.",
        "Je me tais. Tu devrais essayer.",
        "Arrête de pousser.",
        "Non, et pas maintenant ne veut pas dire plus tard.",
        "Tu vas survivre sans cette information. Je prends le risque.",
        "J'ai pas confiance. Tu peux trouver ça injuste, ça change rien.",
        "On s'arrête là.",
        "Mon silence devrait te suffire.",
        "Tu tiens vraiment à rendre cette conversation désagréable ?"
    ],
    convinceSuccess: [
        "Un silence, puis un signe de tête. « D'accord. »",
        "« Bon. Je peux au moins te dire ça. » La voix reste basse.",
        "« Tu marques un point. Prends pas l'habitude. »",
        "« Ah. Dit comme ça, je vois mieux. » Les épaules se relâchent un peu.",
        "« Je vais le regretter, je le sens. » Mais la réponse vient quand même.",
        "« Bon. T'as fait l'effort d'expliquer, je fais celui de répondre. »",
        "Une inspiration, comme avant de plonger les mains dans l'eau froide. Cette fois, pas de détour.",
        "« Sur ce point-là. Pas un de plus. » Un doigt levé, pour que ce soit bien clair.",
        "« C'est agaçant, un argument qui tient. » Un soupir, et la réponse suit.",
        "« Ah, j'avais pas compris comme ça. Attends. » Les yeux dans le vague, le temps de trouver comment le dire sans mentir.",
        "Le regard cherche un moment le vôtre. « Tu feras attention à ce que je dis, hein ? »",
        "« Bon. Autant que je te le dise franchement, plutôt que tu l'apprennes de travers. »",
        "Encore un instant à peser le pour et le contre, les lèvres serrées. Puis un soupir : « Bon. »",
        "« Tu peux arrêter ton discours. Je vais te le dire. »",
        "« Bon, d'accord. Voilà. » Une fois lancée, la suite sort presque toute seule.",
        "« Tu me demandes une réponse, pas toute ma vie. Je peux faire ça. »",
        "« Ça reste entre nous, d'accord ? » Un coup d'œil alentour, et la réponse vient.",
        "« Sur ce coup, je vais te faire confiance. »",
        "Un hochement de tête, l'air de sauter d'un mur pas très haut. Et la réponse vient.",
        "« Si je réponds, tu me laisses finir la phrase ? Bon. »"
    ],
    convinceFailure: [
        "On vous écoute jusqu'au bout. Puis la tête fait non, lentement.",
        "« J'ai compris. C'est toujours non. »",
        "« J'ai vu ce que ça coûte de parler, ici. Non. »",
        "« C'est plus long, mais c'est la même demande. »",
        "« Si ça tourne mal, c'est pas toi qui paies. » Fin de la discussion.",
        "« T'es sincère, je veux bien le croire. Ça suffit pas. »",
        "Pas de réponse. Juste un regard qui attend que vous passiez à autre chose.",
        "« Non. À ton tour d'écouter, pour changer. »",
        "Un petit revers de la main, comme on chasse de la cendre. Le sujet est clos.",
        "« Tu parles bien. Tu vois, je peux te faire un compliment sans dire oui. »",
        "« Peut-être. Mais peut-être, c'est pas assez pour moi. »",
        "« On peut ne pas être d'accord sans se taper dessus. » Une main se lève, paume ouverte. C'est quand même non.",
        "Votre argument glisse sans accrocher, comme de l'eau sur de la tôle.",
        "« Je ne négocie pas ça. »",
        "« J'ai écouté jusqu'au bout. C'est tout ce que t'auras. »",
        "« Belle tentative. Mauvais public. »",
        "Plus vous insistez, plus ses yeux se plissent, comme pour lire ce qu'il y a sous vos mots.",
        "Un long moment de réflexion, sérieux, qui vous laisse espérer. Puis : « Non. »",
        "« Tu es la troisième personne cette semaine à me demander ça. Ça me rend pas plus bavard. »",
        "« Tu peux tourner ça dans tous les sens. C'est toujours toi qui demandes, et moi qui dis non. »"
    ],
    ambientLore: [
        "Ses doigts se frottent l'un contre l'autre, comme pour en faire tomber une cendre qui n'y est plus. Le mot finit par venir.",
        "Un regard passe derrière votre épaule, puis revient à la conversation.",
        "Un coup d'œil alentour, et la voix baisse d'un cran. Pas d'explication.",
        "Un léger pas de côté vous laisse un peu plus de place.",
        "Ses yeux restent sur vous. Ils ne cherchent pas la sortie.",
        "Un changement de pied d'appui, une grimace, les genoux sans doute, et la phrase reprend.",
        "Une réponse monte, s'arrête au bord des lèvres. Plutôt écouter encore.",
        "Un doigt suit une ligne dans la paume de l'autre main, encore et encore, sans y penser.",
        "Un petit signe de tête vous invite à poursuivre.",
        "Un sourire passe, vite ravalé. Inutile de demander.",
        "Quelque part, une porte claque. Vous attendez tous les deux que l'écho passe avant de reprendre.",
        "Le regard s'attarde un instant sur vos mains avant de remonter vers votre visage.",
        "Ses épaules se redressent avant le sujet suivant, comme avant de soulever une caisse.",
        "Entre deux phrases, on n'entend plus que le Bourdon. Le silence dure un peu plus que prévu.",
        "Quand vous parlez, ses yeux ne vous lâchent pas, et ses lèvres ne bougent pas en avance sur la réponse.",
        "Un mot ne vient pas. Une main le dessine dans l'air, tant pis, et la phrase continue.",
        "Les mains cessent de bouger pendant quelques secondes.",
        "Un sourcil se lève. À vous de voir si c'était pour vous.",
        "Les bras se décroisent et retombent. Le silence ne gêne plus tant que ça.",
        "Un souffle discret précède la phrase suivante."
    ]
};


/* Consolidated npc interface text (FR). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "profession.unknown": "Inconnu",
    "profession.hunter": "Chasseur",
    "profession.rondeRunner": "Coureur de Rondes",
    "profession.pharmacist": "Pharmacien",
    "profession.artist": "Artiste",
    "profession.smuggler": "Contrebandier",
    "profession.fence": "Receleur",
    "profession.unemployed": "Sans emploi",
    "profession.apprentice": "Apprenti",
    "profession.child": "Enfant",
    "mood.sad": "triste",
    "mood.relaxed": "détendu",
    "mood.suffering": "souffrant",
    "mood.sick": "malade",
    "mood.grieving": "endeuillé",
    "mood.distracted": "distrait",
    "mood.wary": "sur ses gardes",
    "mood.neutral": "calme",
    "npc.activity.working": "travaille comme {job}",
    "npc.activity.guardDuty": "surveille le quartier",
    "npc.activity.treatingPatients": "passe d’un malade à l’autre et prépare les soins",
    "npc.activity.waitingTreatment": "attend d’être examiné",
    "npc.activity.recovering": "se repose sous surveillance médicale",
    "npc.activity.eating": "prend un repas commun",
    "npc.activity.sleeping": "dort dans son logement",
    "npc.activity.resting": "se repose près de son logement",
    "npc.activity.socialising": "passe du temps avec d’autres habitants",
    "npc.activity.shopping": "regarde ce qu’il y a sur les étals",
    "npc.activity.listeningGossip": "traîne près d’un étal pour écouter les derniers ragots",
    "npc.activity.gossiping": "échange des rumeurs avec d’autres habitants",
    "npc.activity.sellingGoods": "annonce ses prix et sert les clients",
    "npc.activity.preparingDeparture": "vérifie son équipement avant de quitter le Bastion",
    "npc.activity.headingOutside": "attend l’ouverture de la porte extérieure",
    "npc.activity.outsideBastion": "est quelque part au-delà des murs",
    "npc.activity.returningFromOutside": "revient de l’extérieur du bastion",
    "npc.activity.unloadingExpedition": "décharge le matériel rapporté de l’extérieur",
    "npc.activity.checkingGate": "observe la porte et les mouvements des patrouilles",
    "npc.activity.quietMeeting": "parle à voix basse avec quelqu’un près de la porte",
    "npc.activity.visitingPatient": "reste auprès d’un proche malade ou blessé",
    "npc.activity.accompanyingPatient": "reste près d’un jeune patient",
    "npc.activity.receivingNewArrival": "trie les admissions et oriente les patients qui attendent",
    "npc.activity.praying": "assiste à un rassemblement",
    "npc.activity.wandering": "marche sans destination évidente",
    "npc.activity.apprenticeWork": "fait de petites tâches sous surveillance",
    "npc.activity.playing": "joue près de son logement",
    "npc.activity.learning": "participe à une leçon commune",
    "npc.age.child": "enfant",
    "npc.age.adolescent": "adolescent",
    "npc.age.youngAdult": "jeune adulte",
    "npc.age.adult": "adulte",
    "npc.age.olderAdult": "personne âgée",
    "npc.sex.man": "homme",
    "npc.sex.woman": "femme",
    "npc.sex.person": "personne",
    "npc.sex.boy": "garçon",
    "npc.sex.girl": "fille",
    "npc.sex.youngPerson": "jeune personne",
    "npc.height.veryShort": "de très petite taille",
    "npc.height.short": "de petite taille",
    "npc.height.average": "de taille moyenne",
    "npc.height.tall": "de grande taille",
    "npc.height.veryTall": "de très grande taille",
    "npc.body.underweight": "d’une maigreur marquée",
    "npc.body.slim": "de corpulence mince",
    "npc.body.average": "de corpulence moyenne",
    "npc.body.plump": "de corpulence ronde",
    "npc.body.heavy": "de forte corpulence",
    "npc.hair.black": "noirs",
    "npc.hair.darkBrown": "brun foncé",
    "npc.hair.brown": "bruns",
    "npc.hair.auburn": "auburn",
    "npc.hair.red": "roux",
    "npc.hair.blond": "blonds",
    "npc.hair.grey": "gris",
    "npc.hair.white": "blancs",
    "npc.hairLength.shaved": "rasés",
    "npc.hairLength.veryShort": "coupés très court",
    "npc.hairLength.short": "courts",
    "npc.hairLength.ears": "jusqu’aux oreilles",
    "npc.hairLength.shoulders": "jusqu’aux épaules",
    "npc.hairLength.long": "longs",
    "npc.feature.none": "aucun signe distinctif immédiatement visible",
    "npc.feature.burnScar": "une ancienne brûlure",
    "npc.feature.missingFinger": "un doigt manquant",
    "npc.feature.crookedNose": "un nez cassé de travers",
    "npc.feature.facialScar": "une cicatrice au visage",
    "npc.feature.limp": "une boiterie visible",
    "npc.feature.tattoo": "un tatouage effacé",
    "npc.feature.acidScars": "des cicatrices irrégulières laissées par l’acide",
    "npc.feature.damagedEar": "une oreille déchirée",
    "npc.feature.birthmark": "une large tache de naissance",
    "npc.description.known": "{age}; {height}, {build}. Cheveux {hair} {hairLength}. Signe distinctif : {feature}.",
    "npc.description.unknown": "{article} {person}, {height}, {build}, aux cheveux {hair} {hairLength}",
    "relation.stranger": "Inconnu",
    "relation.wary": "Méfiant",
    "relation.disliked": "Peu apprécié",
    "relation.friend": "Ami",
    "relation.closeFriend": "Ami proche",
    "relation.enemy": "Ennemi",
    "people.ageGroup": "Âge",
    "people.physicalDescription": "Apparence",
    "people.populationGenerated": "Cette personne vit au Bastion. Vous la recroiserez sans doute.",
    "conversation.category.discussion": "Discussion",
    "conversation.category.common": "Actions ordinaires",
    "conversation.category.friendly": "Amical",
    "conversation.category.romantic": "Romantique",
    "conversation.category.devious": "Sournois",
    "conversation.category.hostile": "Hostile",
    "people.title": "Personnes présentes",
    "people.empty": "Personne n’est actuellement visible dans cette zone.",
    "people.profession": "Métier",
    "people.apparentState": "État apparent",
    "people.activity": "Activité",
    "people.relation": "Relation",
    "relation.unknown": "Inconnue",
    "relation.acquaintance": "Connaissance",
    "relation.neutral": "Neutre",
    "relation.friendly": "Amicale",
    "relation.hostile": "Hostile",
    "people.available": "Disponible",
    "people.clickToTalk": "Cliquer pour parler",
    "people.unavailable": "Indisponible",
    "people.unavailable.sleeping": "Dort profondément.",
    "people.unavailable.treatment": "Reçoit actuellement des soins.",
    "people.unavailable.medicalEmergency": "Une urgence médicale l’accapare.",
    "people.unavailable.urgentTask": "N’a pas le temps de s’arrêter.",
    "people.unavailable.working": "Travaille et ne peut pas s’interrompre.",
    "people.unavailable.guardDuty": "Ne peut pas abandonner sa surveillance.",
    "people.unavailable.unwell": "N’est pas en état de tenir une conversation.",
    "people.unavailable.unwilling": "Ne souhaite pas vous parler pour le moment.",
    "people.talkAria": "Parler avec {name}",
    "conversation.title": "Conversation",
    "conversation.personMissing": "Cette personne ne se trouve plus ici.",
    "conversation.askName": "Demander son nom",
    "conversation.askFullName": "Demander son nom complet",
    "conversation.askWork": "Demander son métier",
    "conversation.askWorkDetails": "Demander davantage de détails sur son travail",
    "conversation.askBastion": "Poser des questions sur la vie dans le Bastion",
    "conversation.askWellbeing": "Lui demander comment ça va",
    "conversation.smallTalk": "Échanger quelques mots",
    "conversation.leave": "Prendre congé",
    "conversation.category.departure": "Fin de la conversation",
    "conversation.convince.persuasion": "Tenter de gagner sa confiance [Persuasion {value}]",
    "conversation.convince.empathy": "Faire preuve d’empathie [Empathie {value}]",
    "conversation.convince.deception": "Inventer un prétexte convaincant [Tromperie {value}]",
    "conversation.convince.intimidation": "Faire pression par la menace [Intimidation {value}]",
    "conversation.doNotInsist": "Ne pas insister",
    "conversation.response.notInsist": "Vous n’insistez pas. En face, les épaules se relâchent un peu, et la question reste sans réponse.",
    "conversation.response.bastion.guard": "Apprends les règles. Même celles que tu trouves idiotes : surtout celles-là, on remarque vite quand quelqu'un les ignore.",
    "conversation.response.bastion.medic": "N'attends pas de devoir ramper jusqu'à l'infirmerie. « Ça va passer », c'est une phrase. Pas un soin.",
    "conversation.response.bastion.outside": "Les murs, ça aide. Ça n'arrange pas tout, tu l'auras remarqué. Mais dehors... je préfère encore avoir des murs dont me plaindre.",
    "conversation.response.bastion.worker": "Du travail, puis quelque chose à manger. Le reste, on essaie de le faire tenir autour. C'est pas un grand projet, je sais.",
    "conversation.response.bastion.generic": "Les gens regardent ce que tu fais. Puis ils se font une idée. Puis ils mettent un temps fou à en changer. Ça marche dans les deux sens, heureusement.",
    "conversation.mentor.category": "Formation",
    "conversation.mentor.friendlyReveal": "La voix baisse un peu. « Pour {skill}, je pourrais te montrer deux ou trois choses. Pas tout d'un coup. Tu me demandes, et on voit. »",
    "conversation.mentor.request": "Pouvez-vous me former ?",
    "conversation.mentor.skillPrompt": "« Oui, mais apprendre quoi ? Dis-moi où tu en es. »",
    "conversation.mentor.skillChoice": "Demander une formation en {skill}",
    "conversation.mentor.pitchPrompt": "« Je t'écoute. Pourquoi est-ce que je prendrais du temps pour ça ? »",
    "conversation.mentor.reason.money": "Pour l’argent ?",
    "conversation.mentor.reason.learn": "Parce que j’ai envie d’apprendre.",
    "conversation.mentor.reason.whyNot": "Pourquoi pas ?",
    "conversation.mentor.cancel": "Laissez tomber.",
    "conversation.mentor.offer.money": "« {cost} jetons. Voilà, au moins on sait de quoi on parle. On commence si ça te convient. »",
    "conversation.mentor.offer.learn": "« Avoir envie, c'est un début. Il faudra supporter de rater aussi. {cost} jetons pour la leçon; ça te va ? »",
    "conversation.mentor.offer.whyNot": "« Pourquoi pas... Parce que j'ai autre chose à faire ? Enfin. {cost} jetons, et je te montre. »",
    "conversation.mentor.offer.free": "« Garde tes jetons. Par contre, si tu comprends pas, tu le dis. Faire semblant, ça nous fait perdre du temps à tous les deux. »",
    "conversation.mentor.take": "Accepter — {cost} jetons — {minutes} min",
    "conversation.mentor.takeFree": "Accepter — gratuit — {minutes} min",
    "conversation.mentor.notNow": "Pas maintenant.",
    "conversation.mentor.refusal.busy": "« Pas maintenant. Je finirais par tout te montrer trop vite et m'énerver parce que tu ne suis pas. Mauvaise leçon pour tout le monde. »",
    "conversation.mentor.refusal.unwell": "« Pas aujourd'hui. Je dois déjà faire attention pour tenir mes propres idées en place. Je ne vais pas t'en donner de mauvaises en plus. »",
    "conversation.mentor.refusal.dislike": "« Non. Et je préfère te le dire tout de suite plutôt que de nous faire passer un mauvais moment. Demande à quelqu'un d'autre. »",
    "conversation.mentor.refusal.moneyAltruist": "« Tu me parles de jetons. Moi, je voudrais savoir si tu veux apprendre, pas seulement acheter mon temps. Non, pas comme ça. »",
    "conversation.mentor.refusal.generic": "« Non, pas cette fois. Je sais que c'est pas la réponse que tu espérais. »",
    "conversation.mentor.cancelled": "« D'accord. On en reste là. »",
    "conversation.mentor.declined": "Vous remettez la leçon à plus tard. « Comme tu veux. Si l'envie te reprend, tu sais où me trouver. »",
    "profession.guard": "Garde",
    "profession.clerk": "Employé des admissions",
    "profession.scout": "Éclaireur",
    "profession.scavenger": "Récupérateur",
    "profession.driver": "Conducteur de charrette",
    "profession.medic": "Soignant",
    "profession.orderly": "Aide-soignant",
    "profession.patient": "Patient",
    "profession.vendor": "Marchand",
    "profession.courier": "Coursier",
    "profession.priest": "Prêtre",
    "profession.preacher": "Prêcheur",
    "profession.insectKeeper": "Éleveur d’insectes",
    "profession.repairer": "Réparateur de cages",
    "profession.myceliumWorker": "Ouvrier du mycélium",
    "profession.rondeCutter": "Découpeur de Rondes",
    "profession.chemist": "Transformateur",
    "profession.porter": "Porteur",
    "profession.storekeeper": "Magasinier",
    "profession.blacksmith": "Forgeron",
    "profession.mechanic": "Mécanicien",
    "profession.cook": "Cuisinier",
    "profession.server": "Serveur",
    "profession.resident": "Habitant",
    "profession.dealer": "Revendeur",
    "profession.escort": "Accompagnatrice",
    "profession.escort.male": "Accompagnateur",
    "profession.adviser": "Conseiller",
    "profession.secretary": "Secrétaire",
    "profession.caretaker": "Gardien des lieux",
    "profession.official": "Responsable administratif",
    "profession.servant": "Domestique",
    "mood.watchful": "vigilant",
    "mood.impatient": "impatient",
    "mood.tired": "fatigué",
    "mood.anxious": "anxieux",
    "mood.busy": "occupé",
    "mood.cheerful": "guilleret",
    "mood.irritated": "irrité",
    "mood.focused": "concentré",
    "mood.exhausted": "épuisé",
    "mood.nervous": "nerveux",
    "mood.suspicious": "méfiant",
    "mood.calm": "étrangement calme",
    "mood.proud": "sûr de lui",
    "mood.bored": "ennuyé",
    "mood.hurried": "pressé",
    "conversation.category.workplace": "Travail",
    "npc.activity.debatingDoctrine": "discute doctrine avec des prédicateurs rivaux",
    "npc.activity.leadingAssembly": "dirige l’assemblée du soir",
    "npc.activity.attendingAssembly": "assiste au rassemblement de son culte",
    "npc.activity.secretAssembly": "a disparu dans un rassemblement nocturne secret",
    "npc.activity.listeningPreachers": "écoute des prédicateurs concurrents",
    "npc.activity.preachingSquare": "prêche aux passants sur la Place centrale",
    "npc.activity.visitingSick": "visite les malades et parle à voix basse près de leurs lits",
    "npc.activity.privateMeeting": "tient un rendez-vous pastoral privé",
    "npc.activity.councilBusiness": "défend une affaire doctrinale ou administrative devant le Conseil",
    "npc.activity.preparingProcession": "prépare les bannières, les orateurs et le trajet d’une procession",
    "npc.activity.blessingConvoy": "bénit un convoi avant l’ouverture de la porte extérieure",
    "npc.activity.accompanyingConvoy": "accompagne un convoi au-delà des murs du Bastion",
    "npc.activity.returningWithConvoy": "revient avec un convoi et s’occupe de ses survivants ébranlés",
    "npc.activity.clergyResting": "se repose à l’écart entre deux obligations religieuses",
    "marek.train.title": "La gare",
    "marek.train.person.unknown": "La personne âgée",
    "marek.train.firstIntro": "Le manteau boutonné de travers, une personne âgée s’arrête à quelques pas de vous. Un regard à droite, à gauche, puis vers les passants. Quelqu’un demande : « Comment tu t’appelles ? » La réponse vient sans hésiter : « Marek. »",
    "marek.train.familiarIntro.0": "Vous reconnaissez {name} presque aussitôt.",
    "marek.train.familiarIntro.1": "C’est encore {name}, à scruter les alentours pendant que les autres continuent leur chemin.",
    "marek.train.familiarIntro.2": "{name} est de nouveau là, au milieu du passage, à dévisager les gens un par un.",
    "marek.train.familiarIntro.3": "{name}, encore. Vous savez déjà quelle question risque de suivre.",
    "marek.train.familiarIntro.4": "Cette silhouette voûtée, vous la reconnaîtriez de loin, maintenant. {name}, évidemment.",
    "marek.train.familiarIntro.5": "Vous apercevez {name}, toujours à la recherche de la gare.",
    "marek.train.familiarIntro.6": "Pas besoin de demander son nom cette fois : c’est {name}.",
    "marek.train.familiarIntro.7": "Vous croisez encore {name}. Toujours ce même air buté, comme si la gare allait finir par apparaître à force d’être cherchée.",
    "marek.train.scene.1": "{name} s’arrête près de la porte de la caserne et demande à un garde si la gare se trouve derrière la grande porte extérieure. Le garde reste un moment sans répondre, puis détourne les yeux. Marek vous remarque. « Tu sais, toi, non ? Elle est où, la gare ? »",
    "marek.train.scene.2": "{name} interroge les gens qui reviennent d’expédition. « Quel convoi va jusqu’à la gare ? Il me faut le train, pas un camion. » On lui répond sans s’arrêter. Marek finit par se tourner vers vous. « Tu connais le chemin ? »",
    "marek.train.scene.3": "{name} se tient près de l’entrée de l’infirmerie et demande les horaires des trains à un aide-soignant. Celui-ci lui répond qu’il n’y en a pas. Marek fronce les sourcils puis se tourne vers vous. « Alors peut-être que tu sais où est la gare. »",
    "marek.train.scene.4": "{name} passe d’un étal à l’autre en demandant où l’on vend les billets. Un marchand lui ordonne de ne plus bloquer son comptoir. Marek vient vers vous. « La gare. C’est par quelle rue ? »",
    "marek.train.scene.5": "{name} regarde des ouvriers déplacer des caisses de larves. Le claquement métallique des machines lui arrache un sourire. « Un train », murmure Marek. Puis, à vous : « L’entrée de la gare, c’est de quel côté ? »",
    "marek.train.scene.6": "{name} a arrêté deux ouvriers des presses pour leur demander où les rails traversent la manufacture de mycélium. Ils rient sans lui répondre. Marek cherche votre regard. « Eux, ils ne se souviennent plus. Toi, peut-être ? »",
    "marek.train.scene.7": "{name} demande à un porteur si les entrepôts étaient autrefois la consigne à bagages. Le porteur l’écarte d’un geste. Marek pointe plus loin dans le quartier. « Les quais doivent être par là-bas. C’est bien ça ? »",
    "marek.train.scene.8": "{name} demande à un forgeron si l’on répare les locomotives ici. Le forgeron sourit, mais la question revient, mot pour mot. Le sourire disparaît. Marek vous aperçoit. « On les répare où, les trains, maintenant ? »",
    "marek.train.scene.9": "{name} a coincé un serveur et lui demande, pour la troisième fois, à quelle heure part le train après le repas du soir. « Il y avait un horaire, avant », insiste Marek. Quand le serveur finit par s’éloigner, Marek se tourne vers vous. « Toi, tu sais où est la gare ? »",
    "marek.train.scene.10": "{name} hésite entre les ruelles et demande aux passants laquelle mène à la gare. La plupart l’ignorent. Marek accroche votre regard. « Tu habites par ici ? Alors tu dois savoir. »",
    "marek.train.scene.11": "{name} tente de convaincre un employé qu’un bureau de la Maison du Conseil doit forcément conserver les horaires des chemins de fer. L’employé lui montre la sortie. Marek se tourne vers vous. « J’ai peut-être demandé au mauvais bureau. Elle est où, la gare ? »",
    "marek.train.scene.12": "{name} attend près de la Maison des Assemblées et demande aux fidèles qui sortent si le dernier train attend la fin du sermon. « Ça n’a aucun sens », marmonne quelqu’un. Marek vous demande : « Il n’est pas encore parti, hein ? »",
    "marek.train.scene.13": "{name} interroge un domestique des Quartiers hauts pour savoir quelle avenue propre mène à la gare. Le domestique refuse de répondre. Marek vous adresse un regard plein d’espoir. « Toi, tu as l’air de connaître le chemin. »",
    "marek.train.choice.lie": "Mentir et lui donner une fausse direction",
    "marek.train.choice.cruel": "Répondre sèchement qu’il n’y a pas de gare et lui dire d’arrêter d’ennuyer les gens",
    "marek.train.choice.leave": "Partir et le laisser seul",
    "marek.train.choice.kind": "Lui expliquer doucement qu’il n’y a plus de gare",
    "marek.train.result.lie": "Vous désignez avec assurance une direction au hasard et inventez même deux embranchements. Marek écoute vos indications très sérieusement, vous remercie, puis s’en va du côté indiqué. Vous ignorez jusqu’où mènera ce mensonge.",
    "marek.train.result.cruel": "Vous coupez court : « Il n’y a pas de gare. Arrêtez d’ennuyer tout le monde avec ça. » Marek baisse les yeux. Personne ne dit rien.",
    "marek.train.result.cruel.defended": "Vous dites à Marek d’arrêter d’ennuyer les gens. {defender} se place entre vous. « Il n’y a pas de gare, d’accord. Mais tu vois bien que Marek ne sait plus où aller. C’est une raison pour traiter quelqu’un comme de la merde ? » Quelques personnes se sont arrêtées pour écouter. Marek s’éloigne, et leurs regards restent sur vous.",
    "marek.train.result.leave": "Vous passez votre chemin sans répondre. Marek reste là et regarde les autres passants, à la recherche de quelqu’un qui voudra bien s’arrêter.",
    "marek.train.result.kind": "Vous expliquez doucement à Marek qu’il n’y a plus de gare ici. Tout cela a disparu avec l’ancien monde. Marek vous regarde longtemps, hoche la tête, puis reprend sa marche sans direction précise.",
    "marek.train.result.kind.final": "Vous répétez doucement à Marek qu’il n’y a pas de gare. Cette fois, Marek ne s’éloigne pas. Les lèvres tremblent, puis viennent les sanglots. « Je sais. Je sais bien qu’il n’y en a pas. » Marek s’essuie le visage des deux mains. « Mais ce n’est pas une raison pour perdre espoir. » La voix hésite, puis les souvenirs se précisent : des machines d’acier plus longues que des maisons, des wagons pleins d’inconnus, le bruit des roues d’un pays à l’autre, les sifflements qu’on entendait de loin. Pendant quelques instants, les mots viennent sans hésitation. « Tu as raison. Il n’y en a plus. » Un regard vers la porte du Bastion. « Alors il faut en construire une. » Marek reprend sa marche avant que vous ayez pu demander comment."
});

/* v0.4.0: small talk drawn from what the resident is living through (mourning, injury, debt, sanction, a city crisis, the night)
 * and from what they know of the player (what was done to them, favours owed, the player's work). */
setup.NPC.LIVED_LINES = setup.NPC.LIVED_LINES || {};
setup.NPC.LIVED_LINES.fr = {
    "bereaved": [
        "« Pardon. J'écoute à moitié. » Un temps. « On a enterré quelqu'un, cette semaine. Je sais pas encore où ranger ça. »",
        "« Parle-moi de n'importe quoi. Tant que ça me fait penser à autre chose qu'à la place vide à table. »",
        "Le regard reste sur un point derrière votre épaule. « Tout le monde me dit que ça passe. Toi, tu dis rien. C'est mieux. »"
    ],
    "bereavedClosed": [
        "« Pas aujourd'hui. On a perdu quelqu'un. » La conversation s'arrête là.",
        "« Tu tombes mal. Vraiment mal. » Pas d'explication, mais les yeux sont rouges."
    ],
    "injured": [
        "Une grimace en changeant d'appui. « Fais pas attention. Ça tire quand je bouge, depuis l'autre jour. »",
        "« Tu sais ce qui coûte le plus cher, ici ? Pas la blessure. Les jours où tu peux pas travailler à cause d'elle. »",
        "« On me dit de me reposer. Avec quoi ? Le repos, ça se paie aussi. »"
    ],
    "injuredClosed": [
        "« J'ai mal partout et pas envie de faire la conversation. »",
        "Une main presse le bandage. « Une autre fois. »"
    ],
    "indebted": [
        "« Tu connais quelqu'un qui prête sans demander le double ? Non ? Moi non plus. »",
        "« Je compte. Tout le temps. Les jetons, les jours, ce qui reste. Même en te parlant, je compte. »",
        "« Si quelqu'un vient demander après moi, tu m'as pas vu. » Un sourire qui ne tient pas. « Je plaisante. À moitié. »"
    ],
    "indebtedClosed": [
        "« Si c'est pour de l'argent, j'en ai pas. J'en dois, c'est pas pareil. »",
        "« J'ai assez de gens qui me cherchent. Pas besoin d'un de plus. »"
    ],
    "sanctioned": [
        "« Tu as entendu, je suppose. Tout le monde a entendu. » Un haussement d'épaules. « Au moins, toi, tu viens quand même me parler. »",
        "« On me regarde de travers depuis la sanction. Toi aussi, ou pas encore ? »"
    ],
    "sanctionedClosed": [
        "« Va parler à quelqu'un de bien vu. Ça t'évitera des ennuis. »"
    ],
    "night": [
        "« Toi aussi, tu dors pas ? » Un regard vers les toits. « La nuit, le Bastion fait des bruits qu'on entend pas le jour. »",
        "« À cette heure-ci, soit on travaille, soit on fuit quelque chose. Toi, c'est lequel ? »",
        "« Parle doucement. Les murs sont fins, et les gardes s'ennuient. »"
    ],
    "nightClosed": [
        "« Il est tard. Ce que tu veux, ça peut attendre demain. »"
    ],
    "crisisClosed": [
        "« Avec ce qui se passe en ce moment, j'ai pas la tête à bavarder. »"
    ],
    "crisis_water": [
        "« Tu as vu la file à la citerne ? Deux heures pour un fond de seau. Et on nous dit de pas gaspiller. »",
        "« J'ai rêvé d'eau claire cette nuit. Au réveil, j'avais la gorge en carton. »"
    ],
    "crisis_fever": [
        "« Tu tousses pas, toi ? Tant mieux. Reste loin de l'infirmerie, ils manquent de lits. »",
        "« Ma voisine a de la fièvre depuis trois jours. On lui laisse de l'eau devant la porte. Personne entre. »"
    ],
    "crisis_cold": [
        "« Le soleil s'est pas montré depuis des jours. On brûle tout ce qui brûle, même ce qu'on devrait garder. »",
        "« Tu sens encore tes doigts, toi ? Moi, plus vraiment. »"
    ],
    "crisis_riot": [
        "« T'étais dehors, hier soir ? Ça cassait du côté des rations. Personne sait qui a commencé, tout le monde sait qui va payer. »",
        "« Fais attention à qui t'écoute. En ce moment, une phrase de travers, et t'es du mauvais côté. »"
    ],
    "crisis_ashstorm": [
        "« Encore de la cendre plein la bouche. Ça fait combien de jours que le ciel est gris comme ça ? »",
        "« Mets quelque chose sur ton visage avant de sortir. Ceux qui ont pas de masque crachent noir, le soir. »"
    ],
    "crisis_ironEater": [
        "« La forge est fermée, tu savais ? Ces bestioles mangent le métal. Un outil coûte le prix d'une semaine, maintenant. »",
        "« J'ai vu un Mange-Fer sur une charnière. Le temps de chercher un bâton, il restait plus de charnière. »"
    ],
    "crisis_locusts": [
        "« Les criquets ont tout pris. Tu as vu le prix des rations ? »",
        "« On les entend la nuit, ces criquets. Un bruit de papier qu'on froisse, partout. »"
    ],
    "crisis_rondes": [
        "« Les presses sont fermées à cause des Rondes. Sans mycélium, l'infirmerie va manquer de tout. »",
        "« Mon cousin travaille aux galeries. Il dit que les Rondes ont rongé un étai entier en une nuit. »"
    ],
    "crisis_hornets": [
        "« Encore deux piqûres ce matin, à l'infirmerie. Il paraît qu'il y a une maison pleine de nids. »",
        "« Si tu entends un bourdonnement grave, tu cours. Tu discutes pas, tu cours. »"
    ],
    "crisis_vipers": [
        "« La manufacture d'insectes est fermée. Les vipères de suie mangeaient les élevages. Et nous, on mange quoi ? »",
        "« Regarde où tu mets les pieds. Une vipère, ça se voit pas dans la suie. »"
    ],
    "crisis_weavers": [
        "« Les entrepôts sont fermés, pleins de toiles grises. Les Tisseurs ont tout recouvert. »",
        "« Tu as vu les toiles, aux entrepôts ? On dirait que quelqu'un a emballé le quartier pour le jeter. »"
    ],
    "you_kind": [
        "« Tu sais, l'autre jour… » Un geste vague. « J'y repense encore. Les gens font pas ça, ici. Toi, si. »",
        "« J'ai gardé ce que tu m'as donné. Enfin, pas tout. J'ai mangé le reste. » Un sourire. « Mais j'y ai pensé en mangeant. »"
    ],
    "you_affection": [
        "Le regard s'attarde un peu plus que nécessaire. « Je me demandais si tu repasserais par ici. Voilà. Tu repasses. »",
        "« On parle de tout et de rien, mais je pense à l'autre fois. Toi aussi, ou c'est juste moi ? »"
    ],
    "you_friend": [
        "« Tu te rappelles ta blague, l'autre jour ? Je l'ai racontée à l'atelier. Personne a ri. C'est que je la raconte mal. »",
        "« Avec toi, au moins, je peux dire n'importe quoi. Ça repose. »"
    ],
    "you_humiliated": [
        "« Tu oses venir me faire la conversation, après ce que tu m'as dit devant tout le monde ? » La voix reste basse, ce qui est pire.",
        "« Je te parle par politesse. Pas parce que j'ai oublié. »"
    ],
    "you_humiliatedClosed": [
        "« Après ce que tu m'as balancé l'autre jour ? Tu plaisantes. »"
    ],
    "you_feared": [
        "Un pas en arrière, presque malgré soi. « Je… oui. On peut parler. Tant que tu restes là où tu es. »",
        "Les yeux cherchent la sortie avant de revenir sur vous. « Tu veux quoi, encore ? Je t'ai rien fait. »"
    ],
    "you_fearedClosed": [
        "« Laisse-moi tranquille. S'il te plaît. » Le « s'il te plaît » coûte visiblement quelque chose."
    ],
    "you_cheated": [
        "« Tu veux discuter ? D'accord. Mais je garde une main sur ma bourse. Tu comprendras pourquoi. »",
        "« Les gens disent que t'es quelqu'un de bien. Moi, je sais ce qu'il manquait dans mes poches, l'autre jour. »"
    ],
    "you_cheatedClosed": [
        "« Je parle pas aux gens qui m'ont volé. Même pour dire bonjour. »"
    ],
    "owesYou": [
        "« J'oublie pas que je t'en dois une. Le jour où t'as besoin, tu viens me voir. »",
        "« Tant que je t'ai pas rendu la pareille, je me sens pas tranquille. Dis-moi si je peux faire quelque chose. »"
    ],
    "youOwe": [
        "« Au fait… » Le ton reste léger, les yeux non. « Tu te souviens que tu me dois quelque chose ? Je dis ça comme ça. »",
        "« On discute, on discute. Mais j'attends toujours que tu me rendes ce que je t'ai avancé. »"
    ],
    "job_guard": [
        "« Toi, avec l'uniforme, on te parle pas pareil. Tu l'avais remarqué ? »",
        "« Dis-moi, à la caserne, vous savez qui vole les rations, ou vous faites semblant ? »"
    ],
    "job_inspector": [
        "« Un inspecteur du Conseil qui fait la conversation. Je dois m'inquiéter ou c'est vraiment pour parler ? »",
        "« Tu notes tout ce que je dis, là ? Non ? Dommage. Pour une fois que j'avais des choses à raconter. »"
    ],
    "job_infirmary": [
        "« Tu travailles à l'infirmerie, toi ? Alors dis-moi franchement : cette toux, c'est grave ou pas ? »",
        "« Ma sœur dit que vous avez été gentils avec elle, à l'infirmerie. Tu lui diras merci, à qui l'a soignée. »"
    ],
    "job_forge": [
        "« Tu sens le métal chaud. Ça s'entend aussi, tu parles plus fort que les autres. La forge, ça rend sourd. »",
        "« Si j'ai une lame à redresser, je peux passer te voir ? Pas cher, hein. »"
    ],
    "job_market": [
        "« Toi, au marché, tu sais quand les prix vont monter avant tout le monde. Allez, dis-le-moi. »",
        "« Tu m'avais vendu un truc, la semaine dernière. Il a tenu. Je m'y attendais pas. »"
    ],
    "job_courier": [
        "« Toujours à courir dans tout le Bastion ? Tu dois en entendre, des choses, aux portes. »",
        "« Si t'as un pli pour quelqu'un que je connais, tu me diras ce qu'il y avait dedans ? Non, bien sûr. »"
    ],
    "job_restaurant": [
        "« C'est toi qui fais la soupe, au réfectoire ? Alors c'est à toi que je dois me plaindre. »",
        "« La soupe d'hier était bonne. Je sais pas si c'était toi, mais je te le dis quand même. »"
    ],
    "job_insect": [
        "« Tu travailles avec les insectes ? Ça te dégoûte pas, à la longue ? Moi, je pourrais pas. »",
        "« Tu ramènes l'odeur de la manufacture sur toi. Pas grave. Ici, tout le monde sent quelque chose. »"
    ],
    "job_mycelium": [
        "« Aux presses ? Fais attention à tes mains. J'ai connu quelqu'un, là-bas. Il lui manque deux doigts. »",
        "« Le mycélium, c'est vrai que ça te rentre dans la peau ? Tu as la couleur, un peu. »"
    ],
    "job_warehouse": [
        "« Aux entrepôts, vous savez ce qu'il reste vraiment dans les réserves. Ça va tenir, l'hiver ? »",
        "« Il paraît que des caisses disparaissent, chez vous. Toi, tu vois rien, j'imagine. »"
    ],
    "job_none": [
        "« Toujours pas de travail ? Moi, à ta place, j'irais voir à la caserne. Ils prennent n'importe qui. »",
        "« Tu cherches encore une place ? Ça viendra. Ici, les places, elles se libèrent. Pas toujours pour de bonnes raisons. »"
    ],
    "you_kindClosed": [
        "« Pour l'autre jour. Merci. » Le mot sort difficilement, et c'est tout ce que vous aurez."
    ],
    "you_affectionClosed": [
        "« Pas ici. Pas devant tout le monde. »"
    ],
    "you_friendClosed": [
        "« Pas d'humeur à rire aujourd'hui. Même avec toi. »"
    ],
    "owesYouClosed": [
        "« Je t'en dois une, je sais. Pas la peine de me le rappeler. »"
    ],
    "youOweClosed": [
        "« Tu viens parler ? Rends-moi d'abord ce que tu me dois. »"
    ]
};

/* v0.4.0: one follow-up question on what the resident just brought up: [label, answer, answer without a known name]. */
setup.NPC.LIVED_FOLLOWUPS = setup.NPC.LIVED_FOLLOWUPS || {};
setup.NPC.LIVED_FOLLOWUPS.fr = {
    "bereaved": [
        "Demander qui est mort",
        "« {dead}. » Un temps. « On mangeait ensemble, le soir. Maintenant je mange debout, pour pas voir la chaise. »",
        "« Quelqu'un de proche. Le nom, je l'ai pas encore dit à voix haute. Pas aujourd'hui. »"
    ],
    "injured": [
        "Demander comment c'est arrivé",
        "« Au travail. Une seconde d'inattention, et voilà. Le pire, c'est qu'on m'a retenu la journée. »"
    ],
    "indebted": [
        "Demander à qui l'argent est dû",
        "« À {creditor}. {amount} jetons. Dit comme ça, ça a l'air de rien. Essaie de les trouver, toi. »",
        "« À qui ? À trop de monde. Laisse tomber. »"
    ],
    "sanctioned": [
        "Demander ce qu'on lui reproche",
        "« Officiellement ? Un manquement. En vrai, j'ai dit non à quelqu'un qui avait l'habitude qu'on lui dise oui. »"
    ],
    "crisis": [
        "Demander ce qu'on dit d'autre",
        "« On dit que ça va durer. On dit que le Conseil le savait. On dit beaucoup de choses. Moi, je fais des réserves. »"
    ],
    "night": [
        "Demander ce qui l'empêche de dormir",
        "« Les comptes. Toujours les comptes. Et un bruit dans le mur que personne d'autre entend. »"
    ],
    "apology": [
        "Présenter des excuses",
        "« Des excuses. » Un long regard. « Je les prends. Je te pardonne pas pour autant. Mais je les prends. »"
    ],
    "thanks": [
        "Dire que ça t'a fait plaisir aussi",
        "« Alors on est deux. » Un sourire, rapide, mais vrai."
    ],
    "release": [
        "Dire que vous êtes quittes",
        "« Rien ? » Un silence surpris. « Personne m'a jamais dit ça, ici. Je l'oublierai pas, justement. »"
    ],
    "promise": [
        "Promettre de rembourser bientôt",
        "« Bientôt. » Le mot est répété lentement. « Je note. Moi aussi, je sais compter les jours. »"
    ]
};
setup.translations.fr["conversation.category.followUp"] = "Rebondir";

/* v0.4.0: verbal habits, see 40b-npc-speech-tics.js. */
setup.NPC.SPEECH_TICS = setup.NPC.SPEECH_TICS || {};
setup.NPC.SPEECH_TICS.fr = {
    "swearer": [
        "Putain. ",
        "Bordel. ",
        "Merde, à la fin. "
    ],
    "elder": [
        "Écoute-moi bien. ",
        "Je vais te dire une chose. "
    ],
    "child": [
        " Un pied gratte la poussière.",
        " Les mains restent enfoncées au fond des poches."
    ],
    "cynic": [
        " Remarque, au cimetière, personne se plaint.",
        " Bah. On crèvera tous. Mais pas aujourd'hui.",
        " Enfin. Ça pourrait être pire. On pourrait siéger au Conseil."
    ],
    "seeker": [
        " Tu vois ?",
        " Enfin, tu me suis."
    ],
    "suspicious": [
        " Pourquoi tu demandes ?",
        " Qui veut savoir, au juste ?"
    ],
    "counter": [
        "Des doigts comptent quelque chose sur le rebord le plus proche. ",
        "Un coup d'œil à un carnet, d'abord. "
    ],
    "nervous": [
        " Un petit rire nerveux suit.",
        " Le regard file vers la porte, puis revient."
    ],
    "sigher": [
        "Un soupir, d'abord. ",
        "Un long souffle par le nez. "
    ]
};
