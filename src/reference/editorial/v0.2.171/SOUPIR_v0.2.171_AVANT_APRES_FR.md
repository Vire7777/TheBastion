# SOUPIR: The Bastion - v0.2.171, textes de la pegre avant / apres

Base: v0.2.170. Extraits exacts des tables de traduction compilees, pas de brouillons.

43 cles narratives distinctes, 172 valeurs localisees (fr/en/es/hu).

## 088 - Entrer dans le reseau et rendre compte

### underworld.meeting.intro

**Avant (v0.2.170)**

> Derrière le comptoir, quelqu'un écarte un rideau. {name} attend dans l'arrière-salle. Une seconde personne se lève à votre arrivée. « Je n'avais pas terminé », proteste-t-elle. « Tu reviendras », répond le chef. La place se libère pour vous.

**Apres (v0.2.171)**

> Derrière le rideau, une voix proteste : « Deux jours, tu m'avais dit deux jours. » Une chaise racle le sol. {name} relève les yeux vers vous. « Cette affaire attendra demain. Toi, entre. » La personne qui sort cherche son manteau sans le trouver tout de suite. Le chef attend que la porte retombe avant de demander ce que vous voulez.

### underworld.meeting.offer

**Avant (v0.2.170)**

> « Du travail, oui, il y en a. La question, c'est ce que tu feras quand quelqu'un te dira non. » Le chef tape deux fois sur le carnet. « Porte un paquet, trouve un acheteur, récupère une somme. Et ramène ma part. On parlera du reste après. »

**Apres (v0.2.171)**

> Le chef garde une main sur son carnet. « Tu veux travailler ? Il y a des paquets à remettre, des gens à trouver, des sommes à rentrer. » Vous demandez ce qu'il arrive quand quelqu'un refuse. « Ça dépend. Tu peux insister. Tu peux revenir me dire que tu n'as rien obtenu. Ce que je ne veux pas, c'est apprendre par quelqu'un d'autre ce que tu as fait en mon nom. » Il ouvre enfin le carnet.

### underworld.mission.noTarget

**Avant (v0.2.170)**

> Le chef vérifie deux pages du carnet, puis le ferme. « Rien à confier pour l'instant. Et ne va pas t'inventer une affaire pour me faire plaisir. »

**Apres (v0.2.171)**

> Le chef parcourt la liste, s'arrête sur un nom, puis le barre. « Non. Pas cette fois. » Vous lui demandez s'il n'y a vraiment personne. « Il y a du monde. Ce n'est pas la même chose que quelqu'un à qui je peux t'envoyer. » Il referme le carnet. Aucune mission n'est confiée.

### underworld.mission.accepted

**Avant (v0.2.170)**

> Le chef vous donne une affaire : {task}. Contact : {name}. « Pas besoin de me raconter comment tu t'y prends. Je veux seulement savoir si c'est fait. Et je veux ma part. »

**Apres (v0.2.171)**

> Le chef tourne une fiche vers vous. On y lit : {task}. En marge figure le contact : {name}. « Lis bien avant de dire oui. » Vous posez une question sur la personne. « C'est justement pour ça que je t'envoie. Tu me rapporteras ce que tu auras fait, pas une histoire inventée pour que ça sonne mieux. Et garde de quoi payer la part du réseau. » Vous repartez avec l'affaire.

### underworld.mission.cancelled

**Avant (v0.2.170)**

> Le chef reprend la fiche. « Tu pouvais dire non avant de la prendre. » Il raye votre nom au crayon, sans hausser le ton.

**Apres (v0.2.171)**

> Le chef reprend la fiche inachevée et la garde ouverte pendant que vous vous expliquez. « Donc je ne peux plus compter sur toi pour celle-là. » Vous confirmez. Il frotte la trace laissée par son crayon. « Bon. Je vais devoir trouver quelqu'un d'autre. » La mission est abandonnée ; le travail, lui, n'a pas disparu.

### underworld.mission.failed

**Avant (v0.2.170)**

> La mission échoue. Quelqu'un a vu votre visage au mauvais moment ; une seconde personne a peut-être retenu votre voix. « Tu pensais vraiment que personne ne regarderait ? » vous lance-t-on avant que vous puissiez vous éloigner. Le travail reste à faire.

**Apres (v0.2.171)**

> La tentative tourne mal. Une question de trop, un geste mal interprété, et la personne en face cesse de vous faire confiance. « Non. On arrête là. » Vous n'insistez pas davantage. Vous avez attiré l'attention sans obtenir le résultat attendu ; l'affaire reste inachevée.

### underworld.report.noMoney

**Avant (v0.2.170)**

> Il manque {due} jetons pour solder l'affaire. Le chef regarde la somme, puis votre visage. « Je peux comprendre un refus. Je peux même comprendre une erreur. Mais je veux savoir où est passé l'argent. » Vous ne pouvez pas encore remettre les recettes exigées.

**Apres (v0.2.171)**

> Le chef laisse votre rapport ouvert, puis tend la main. « Et les {due} jetons ? » Vous n'avez pas la somme. Il se recule contre le dossier de sa chaise. « Je ne te demande pas d'aimer la règle. Je te demande de ne pas venir solder une affaire avec des mots. » Le rapport attendra ; vous devez encore réunir la part du réseau.

### underworld.report.accepted

**Avant (v0.2.170)**

> Vous posez {paid} jetons sur la table. Le chef les recompte pendant que vous attendez. « Cette fois, ça colle. » Il marque une ligne de plus dans votre dossier : {count} affaires menées à terme.

**Apres (v0.2.171)**

> Vous posez {paid} jetons devant le chef. Il compte, s'arrête, reprend à partir du troisième. « Excuse-moi. On vient de me raconter trois versions de la même collecte. » Cette fois, le total est bon. Il inscrit l'affaire au registre : {count} missions terminées. « Va manger quelque chose. Demain, on recommence. »

### underworld.courier.completed

**Avant (v0.2.170)**

> Le destinataire prend le paquet par les coins, sans défaire le sceau. « Il a bien dit de ne pas l'ouvrir ? » demande-t-il. Vous confirmez la livraison et recevez {money} jetons. Sur cette somme, {due} sont destinés au réseau.

**Apres (v0.2.171)**

> Le destinataire garde un doigt sur le sceau. « C'est bien tout ? Pas un autre paquet qui va arriver derrière toi ? » Vous lui dites que non. « Tant mieux. J'ai déjà passé la matinée à mentir à quelqu'un. » Il rentre le paquet sans l'ouvrir. Vous recevez {money} jetons, dont {due} reviendront au réseau.

### underworld.courier.failed

**Avant (v0.2.170)**

> Le destinataire n'ouvre pas tout à fait la porte. « Dis-lui que j'ai dit non. Non, attends. Ne lui dis rien. » Le colis revient entre vos mains. Vous pourrez revenir un autre jour.

**Apres (v0.2.171)**

> La porte s'entrebâille juste assez pour laisser voir un visage. « Pas aujourd'hui. » Vous rappelez qu'on vous attend. « Moi aussi, j'attendais qu'on me prévienne. Maintenant, il y a quelqu'un à ma table qui ne doit pas te voir. » Le paquet revient dans vos mains. La livraison n'est pas faite ; vous pourrez réessayer un autre jour.

### underworld.promotion

**Avant (v0.2.170)**

> Le chef annonce votre nouveau grade : {grade}. Près de la porte, deux membres échangent un regard. L'un vous félicite. L'autre vous demande tout de suite qui vous a recommandé.

**Apres (v0.2.171)**

> Le chef annonce votre nouveau grade : {grade}. Vous n'avez pas encore répondu qu'un ancien lève son verre. « Alors, c'est toi qu'il faut embêter, maintenant ? » Un autre ne rit pas. Il veut savoir si les affaires en cours changent de responsable. Le chef lui répond que non, pas ce soir. On vous a promu ; personne n'a promis de vous faciliter la tâche.

## 089 - Epreuves de recrutement

### underworld072.scene.fee

**Avant (v0.2.170)**

> {name} pose son verre. « Du travail ? D'accord. Mais une présentation, ça se paie : {amount} jetons. » Vous demandez ce que couvre cette somme. « Le risque qu'on me voie te parler. »

**Apres (v0.2.171)**

> {name} écarte une place sur la table pour que vous puissiez vous asseoir. « Une présentation, ça vaut {amount} jetons. » Vous demandez à qui va l'argent. « Pas au chef. À moi, qui prends le risque de lui amener une inconnue ou un inconnu. » La personne voit votre expression et sourit : « Tu croyais que je faisais ça par gentillesse ? »

### underworld072.scene.denial

**Avant (v0.2.170)**

> Vous payez. {name} fait disparaître les jetons dans sa poche, puis reprend son verre. « Et la présentation ? » demandez-vous. « J'ai dit que je connaissais du monde. Je n'ai pas dit que ce monde voulait te connaître. » La personne vous laisse assis à la table, sans rendez-vous.

**Apres (v0.2.171)**

> {name} fait glisser l'argent dans une poche et commande à boire. Vous rappelez le rendez-vous promis. « Je t'ai dit que je connaissais le chef. C'est vrai. » Vous attendez la suite. « Mais le connaître, ça ne l'oblige pas à te recevoir. » La personne reprend son verre, bien décidée à ne plus discuter de la différence.

### underworld072.scene.debt

**Avant (v0.2.170)**

> {name} désigne {target} derrière le comptoir. « Cet employé me doit de l'argent. Va le lui réclamer. » Vous demandez un reçu. « T'as besoin d'un reçu pour reconnaître une dette ? » À travers le bar, {target} continue de servir. Aucune preuve ne vous a été montrée.

**Apres (v0.2.171)**

> {name} vous montre le comptoir. « Tu vois {target} ? Va réclamer ce qu'on me doit. » Vous demandez combien et pourquoi. « Tu vas me faire un interrogatoire pour une dette ? » {target} sert un verre, essuie une tache et reprend la file des clients. « Je n'ai pas dit que tu devais frapper qui que ce soit. Je veux voir comment tu t'y prends. » Aucun reçu n'a été montré.

### underworld072.scene.secret

**Avant (v0.2.170)**

> {name} vous montre les clients du menton. « Il paraît que l'un d'eux parle aux gardes. Dis-moi lequel. » « Et si aucun ne leur parle ? » demandez-vous. « Ça aussi, ça me dira quelque chose sur toi. » Vous n'avez aucune preuve.

**Apres (v0.2.171)**

> {name} désigne les habitués d'un mouvement de tête. « Il paraît qu'un de ceux-là parle aux gardes. Choisis lequel. » Vous demandez d'où vient l'information. « Je te demande un nom, pas une enquête. » Une pause. « Mais si tu me donnes le premier qui te passe par la tête, je le saurai aussi. » Vous n'avez aucune preuve contre ces clients.

### underworld072.paid

**Avant (v0.2.170)**

> Vos {amount} jetons sont dans la poche de {name}. « Mais tu avais promis... » commencez-vous. « Je sais ce que j'ai dit », répond la personne en ramenant son propre verre devant elle. Personne ne se présente à vous.

**Apres (v0.2.171)**

> Vous donnez {amount} jetons à {name}. La personne compte sans se cacher, puis pousse votre verre vers vous comme si l'affaire était terminée. « Et la présentation ? » demandez-vous. « Je vais voir. » « Quand ? » « Quand j'aurai quelque chose à te dire. » L'argent est parti ; aucun rendez-vous n'a été pris.

### underworld072.debtProof

**Avant (v0.2.170)**

> « Une preuve ? Va lui demander, à {target}. » Le recruteur montre le comptoir du menton. « Mais s'il te dit non, tu feras quoi ? » Vous n'avez toujours ni reçu ni témoin de la prétendue dette.

**Apres (v0.2.171)**

> « Demande à {target}, si tu tiens tant à avoir une preuve. » Le recruteur ne cherche même pas dans ses poches. Vous lui faites remarquer qu'une dette sans montant ni témoin ne vaut pas grand-chose. « Peut-être. Mais tu n'es pas venu pour discuter de comptabilité, si ? » Rien n'établit la dette.

### underworld072.verified

**Avant (v0.2.170)**

> {name} repose brusquement son verre. « Une dette ? C'est lui qui me doit des excuses. Pourquoi il envoie quelqu'un au lieu de venir lui-même ? » La dette qu'on vous a envoyé réclamer ne tient plus debout.

**Apres (v0.2.171)**

> Quand vous parlez de la dette, {name} s'arrête d'essuyer le comptoir. « Quelle dette ? Je n'ai rien emprunté. » Vous demandez si la personne connaît au moins celui qui vous envoie. « Je sais qu'il vient ici. S'il a quelque chose à me réclamer, qu'il le fasse lui-même. » La dette annoncée n'existe pas.

### underworld072.extorted

**Avant (v0.2.170)**

> Vous exigez de {name} une dette qui n'existe pas. La personne s'essuie les mains sur un torchon. « Je travaille derrière ce comptoir. Ça ne fait pas de moi ton débiteur. » Les autres employés continuent de travailler, mais ils ont entendu. Vous quittez le comptoir avec ce regard derrière vous.

**Apres (v0.2.171)**

> Vous réclamez à {name} un paiement dont vous n'avez aucune preuve. La personne pose son torchon. « Attends. Tu viens me dire que je dois de l'argent, mais tu ne sais même pas combien ? » Vous insistez. « Alors dis-le plus fort. Que les autres entendent ce que tu me reproches. » L'employé ne paie pas ; votre menace a été entendue.

### underworld072.introduced

**Avant (v0.2.170)**

> {name} vous regarde reprendre votre souffle. « Bon. Tu n'as pas fait exactement ce que j'attendais. C'est peut-être mieux. » Le sourire revient. « Demain soir, demande {boss}. Une présentation, pas une place. »

**Apres (v0.2.171)**

> {name} vous fait signe de revenir à la table. « J'avais envie de voir si tu allais choisir le chemin le plus facile. » Vous demandez si c'était donc un jeu. « Pour toi ? Pas sûr. Pour les autres non plus. » La personne boit une gorgée, puis ajoute : « Demain, demande {boss}. Je peux te faire présenter. Je ne peux pas te faire accepter. »

### underworld072.failedChallenge

**Avant (v0.2.170)**

> Votre interlocuteur vous laisse finir, puis se tourne vers la table voisine. « Vous avez entendu ? On vient m'apprendre mon métier. » Un rire court répond. « Ce sera non pour la présentation », ajoute la personne sans vous regarder.

**Apres (v0.2.171)**

> Vous reprenez le raisonnement du recruteur point par point. La personne vous écoute, puis vous coupe sur un détail que vous ne savez pas défendre. « Voilà. Tu voulais me coincer ; tu t'es emmêlé tout seul. » Elle ne donne pas de nom. Vous n'obtenez pas la présentation ce soir.

### underworld072.betrayed

**Avant (v0.2.170)**

> « Tu vendrais n’importe qui pour une place, toi. » {name} repose son verre, la bouche tordue. L’épreuve est terminée.

**Apres (v0.2.171)**

> « Tu ne sais pas si cette personne parle aux gardes. Tu sais seulement que son nom te ferait gagner une place à ma table. » {name} laisse votre accusation sans réponse, puis repousse son verre. « Je n'ai plus rien à te proposer. » La présentation est refusée.

### underworld072.harassedInnocent

**Avant (v0.2.170)**

> « Tu as menacé mon collègue sans vérifier un mot de ce qu’on t’a dit ? » Le mafieux secoue la tête. Vous avez échoué.

**Apres (v0.2.171)**

> Le recruteur vous laisse raconter comment vous avez fait pression sur l'employé. « Et tu as vérifié la dette ? » Vous ne pouvez rien montrer. « Je voulais savoir si tu comprenais ce qu'on te demandait. Pas si tu étais capable d'accuser n'importe qui avec assurance. » Il met fin à l'épreuve. Vous n'obtenez pas d'introduction.

## 090 - Nomination et succession

### underworld081.spontaneous

**Avant (v0.2.170)**

> {sponsor} vous aborde avant l'audience. « J'ai proposé ton nom pour {post}. Oui, sans t'en parler. » Un temps. « Si tu refuses, dis-le-moi franchement. Je devrai retourner expliquer pourquoi. » Le parrain n'a encore rien décidé ; vous êtes libre d'accepter ou non.

**Apres (v0.2.171)**

> Le parrain vous rapporte une proposition de {sponsor} : vous laisser reprendre le poste de {post}. « Tu n'étais pas au courant ? » demande-t-il en voyant votre surprise. « Je lui ai demandé si c'était bien ce qu'il voulait. Maintenant, c'est à toi de répondre. » Rien n'est encore décidé ; vous pouvez accepter d'être proposé ou refuser.

### underworld081.denied

**Avant (v0.2.170)**

> Le parrain referme le dossier du poste de {post}. « Pas maintenant. » Quelqu'un derrière lui semble soulagé. Vous avez reçu un refus, pas une interdiction définitive.

**Apres (v0.2.171)**

> Le parrain parcourt votre demande pour le poste de {post}. Vous l'entendez revenir sur un mot, puis demander ce que vous feriez des affaires en cours. Vous répondez. « Ce n'est pas une mauvaise réponse. Mais je ne te donnerai pas ce poste aujourd'hui. » Vous cherchez ce qui manque. « Si je le savais en une phrase, je te l'aurais dite. » La demande est refusée, sans interdiction d'y revenir.

### underworld081.appointed

**Avant (v0.2.170)**

> Le parrain prononce votre nom pour {post}. {former}, qui occupait la place avant vous, ne dit rien. Un membre lui tend la main ; elle reste un instant dans le vide. Le poste vous revient désormais.

**Apres (v0.2.171)**

> Le parrain vous confie le poste de {post}. Il inscrit votre nom dans le registre, à la suite de l'ancienne mention : {former}. « Tu vas trouver des gens qui te demanderont de tout changer, et d'autres qui ne voudront pas que tu touches à leurs papiers. » Vous demandez qui tranchera les conflits. « Toi, justement. C'est pour ça que je viens de signer. » Vous prenez officiellement la fonction.

### underworld081.acceptedVoluntary

**Avant (v0.2.170)**

> {former} a recommandé votre nom pour le poste de {post}. Le parrain accepte. « Tu aurais pu garder la place », souffle quelqu'un. {former} ne se retourne pas. « J'aurais surtout pu la perdre autrement. » Vous prenez le poste ; la recommandation ne garantit pas que tout le monde vous suivra.

**Apres (v0.2.171)**

> Le parrain vous rapporte ce qu'a proposé {former} : vous laisser prendre la direction de {post}. « Je lui ai demandé s'il voulait encore réfléchir. » Vous voulez savoir pourquoi {former} a choisi de partir. « Demande-le-lui. Ce n'est pas moi qui dois inventer ses raisons. » La nomination est acceptée, mais l'appui du prédécesseur ne vaut pas celui de toute la branche.

### underworld081.declined

**Avant (v0.2.170)**

> Vous refusez le poste. La personne qui vous a proposé garde la main sur le dossier quelques secondes. « J'aurais préféré l'apprendre avant d'en parler au parrain. » Vous vous expliquez sans chercher à l'humilier. Aucun poste ne change de main.

**Apres (v0.2.171)**

> Vous dites au parrain que vous ne prendrez pas le poste proposé. Il repose sa plume. « Tu me refuses le poste ou tu refuses de devoir quelque chose à la personne qui t'a recommandé ? » Vous lui donnez votre raison. Il écoute sans vous interrompre. « Bon. J'aime mieux un refus maintenant que six semaines d'excuses. » Aucun poste ne change de main.

### underworld081.steppedDown

**Avant (v0.2.170)**

> Vous abandonnez la responsabilité de {post}. « Qui signe à ta place maintenant ? » demande quelqu'un devant les registres. Personne n'a encore de nom à donner. Le poste est vacant ; les autres membres pourront le réclamer.

**Apres (v0.2.171)**

> Vous annoncez que vous renoncez à la responsabilité de {post}. Le parrain vous demande qui reprendra les dossiers en cours. Vous ne pouvez pas lui donner de nom. « D'accord. Je préfère que tu le dises avant que des gens attendent des ordres que tu n'as plus l'intention de donner. » Il raye votre fonction. Le poste devient vacant et pourra être réclamé.

### underworld081.sponsorDenied

**Avant (v0.2.170)**

> Le parrain écoute votre recommandation. « Tu lui confierais ta caisse ? » Vous répondez. « Ce n'est pas ce que je t'ai demandé. » Il referme le dossier. Votre proposition est refusée ; la confiance n'est pas acquise.

**Apres (v0.2.171)**

> Le parrain relit le nom que vous recommandez, puis referme le dossier. « Tu le connais assez pour lui confier le travail, ou assez pour vouloir lui faire plaisir ? » Vous commencez à parler de sa loyauté. « Je n'ai pas dit qu'il était déloyal. Je t'ai demandé s'il saurait faire tourner le poste. » Votre recommandation est refusée pour l'instant.

### underworld081.sponsored

**Avant (v0.2.170)**

> {name} reçoit la responsabilité de {post}. « Je ne savais pas que tu pensais à moi », glisse la personne en passant près de vous. L'ancien titulaire, lui, n'a encore rien dit.

**Apres (v0.2.171)**

> La nomination est confirmée : {name} prend la responsabilité de {post}. Vous connaissez ce nom, vous l'avez proposé ; vous savez aussi que les collègues n'ont pas tous donné leur avis. Le registre change de main, mais les affaires en cours, elles, attendent encore qu'on s'en occupe.

## 091 - Bar et reseau mycelien

### underworld082.bar.quiet

**Avant (v0.2.170)**

> Vous demandez à la direction du bar de réduire les allées et venues. « On ne peut pas faire boire les clients en leur disant de ne parler à personne », objecte un serveur. « Pas besoin de les faire taire. Juste de fermer la mauvaise porte », répond le responsable. La surveillance se relâche ; la branche de la rue perd des facilités.

**Apres (v0.2.171)**

> Vous demandez moins de passage dans les arrière-salles. Le responsable du bar sort le plan des services. « Il faudra dire à ceux de la rue de venir ailleurs. » Un serveur lève les yeux de ses verres. « Et s'ils demandent pourquoi ? » « Dis que la porte ferme. C'est vrai. » Le serveur n'a pas l'air convaincu. Le bar sera plus discret ; la branche de la rue perd une partie de ses habitudes.

### underworld082.bar.shared

**Avant (v0.2.170)**

> « Si les vendeurs passent par ici, ils passeront aussi sous les yeux de mes serveurs », prévient le responsable du bar. « Justement », répond quelqu'un de la rue. Vous ouvrez les arrière-salles à leurs affaires. Les deux branches coopèrent davantage, mais les soupçons montent.

**Apres (v0.2.171)**

> Vous autorisez les vendeurs de la rue à utiliser les arrière-salles du bar. Le responsable compte les portes du regard. « J'ai déjà du mal à expliquer pourquoi des gens entrent sans commander. » Quelqu'un de la rue propose de payer les boissons. « Ce n'est pas le prix des boissons qui m'inquiète. » Vous maintenez la décision. Les deux branches coopèrent davantage, au prix de soupçons supplémentaires.

### underworld082.network.quiet

**Avant (v0.2.170)**

> Vous demandez au réseau de ralentir. « Et les gens qui comptent sur nos livraisons ? » proteste un contact. « Ils compteront sur quoi si les gardes nous arrêtent ? », réplique un autre. Les échanges deviennent plus discrets et la surveillance baisse ; la discussion, elle, ne se termine pas si facilement.

**Apres (v0.2.171)**

> Vous ordonnez de ralentir les livraisons. Un contact demande s'il doit rappeler ceux qui attendent déjà. « Dis-leur qu'on passera plus tard. » « Tu sais ce que ça fait, plus tard, chez quelqu'un qui n'a plus de réserve ? » Un autre réplique : « Et si les gardes nous prennent tout, ils auront quoi ? » Personne n'est satisfait. Le réseau réduit son exposition.

### underworld082.network.expand

**Avant (v0.2.170)**

> Vous encouragez les dealers à multiplier les contacts. « Il va falloir du monde pour livrer », dit l'un. « Et du monde pour mentir aux gardes », ajoute une autre voix. Les affaires se développent, mais la surveillance s'intensifie aussi. Personne n'a oublié la seconde remarque.

**Apres (v0.2.171)**

> Vous demandez aux dealers de chercher davantage de clients. L'un parle aussitôt des quartiers où il connaît du monde ; une autre personne compte les fioles qui restent. « Tu promets à combien de gens, avec ça ? » « On trouvera. » « On trouve toujours, jusqu'au jour où quelqu'un vient demander ce qu'on lui doit. » Les contacts se multiplient. La surveillance aussi.

### underworld082.blocked

**Avant (v0.2.170)**

> Vous interrompez les ventes de ce fournisseur pour aujourd'hui. « Tu vas vraiment bloquer tout le lot pour ça ? », proteste le dealer. Une autre personne lui répond : « Et toi, combien de temps tu as passé à vérifier le lot ? » Les fioles restent de côté jusqu'au lendemain.

**Apres (v0.2.171)**

> Vous mettez le lot de côté pour aujourd'hui. Le dealer pose une fiole trop fort sur la table. « J'ai déjà des gens qui m'attendent. Qu'est-ce que je leur dis ? » Vous lui rappelez le doute sur la qualité. « Ça, je l'ai compris. Je demande ce que je vais leur dire à eux. » Les ventes de ce fournisseur sont bloquées jusqu'au lendemain, malgré sa colère.

### underworld082.approved

**Avant (v0.2.170)**

> Vous autorisez la vente du lot. Le dealer referme la caisse. « D'accord. Mais si les gardes posent des questions, je leur donne quel nom ? » Vous ne lui en donnez pas. Les ventes peuvent continuer, avec le risque d'attirer l'attention.

**Apres (v0.2.171)**

> Vous autorisez la vente du lot. Le dealer referme la caisse, puis rouvre le couvercle. « Je peux demander pourquoi tu as hésité ? » Vous lui expliquez ce que vous avez vérifié. « Bon. Je voulais juste savoir si, demain, tu allais me dire l'inverse. » Les fioles peuvent être vendues ; la surveillance du réseau risque de monter.

### underworld082.protected

**Avant (v0.2.170)**

> Vous laissez le contact tranquille. « Je peux reprendre mon travail ? » demande la personne. Vous vous écartez. Le lieutenant n'obtiendra pas la pression qu'il espérait exercer ; il pourrait vous en vouloir.

**Apres (v0.2.171)**

> Vous renoncez à faire pression sur le contact. La personne vous regarde encore un moment. « Donc je peux retourner à mes affaires ? » Vous vous écartez. « Bien. Je préfère quand on me laisse finir une journée. » Le lieutenant n'obtient pas le résultat qu'il attendait. Le contact, lui, reprend simplement son travail.

### underworld082.refused

**Avant (v0.2.170)**

> Le dealer secoue la tête. « J'ai déjà quelqu'un à qui rendre des comptes. Je ne vais pas ajouter ton nom pour te faire plaisir. » La personne reprend son travail. L'accord n'est pas conclu ; vous pourrez revenir une autre fois.

**Apres (v0.2.171)**

> Le dealer écoute votre offre en tirant sur sa manche pour la remettre en place. « Tu me demandes de travailler avec vous. Moi, je voudrais déjà savoir qui viendra me demander des comptes si ça tourne mal. » Vous n'avez pas de réponse qui le convainque. « Alors pas aujourd'hui. » L'accord n'est pas conclu ; vous pourrez revenir une autre fois.

### underworld082.warned

**Avant (v0.2.170)**

> Le dealer écoute votre avertissement. « Je savais qu'ils regardaient. Je ne savais pas qu'ils avaient commencé à compter. » Une personne à proximité demande s'il faut arrêter. « Non. Faire moins de bruit. » Le contact accepte de se montrer plus discret.

**Apres (v0.2.171)**

> Vous prévenez le contact que les gardes pourraient s'intéresser à ses allées et venues. Le dealer regarde ses fioles, puis la porte. « J'ai fait exactement les mêmes tournées cette semaine. » « C'est peut-être le problème. » La personne laisse passer un silence. « D'accord. Je vais changer mes habitudes. Mais tu n'as rien à me promettre, hein ? » Le contact devient plus prudent.

### underworld082.negotiated

**Avant (v0.2.170)**

> {name} accepte de travailler avec vous. « D'accord. Mais si un lot est mauvais, tu viens me le dire toi-même. Je ne veux pas l'apprendre quand quelqu'un tombe. » L'accord existe ; la confiance, elle, reste à construire.

**Apres (v0.2.171)**

> {name} accepte finalement de travailler avec vous. Avant de vous laisser partir, le dealer reprend : « Attends. Si une fiole pose problème, tu m'en parles avant que quelqu'un vienne me faire une scène devant tout le monde. » Vous acceptez d'entendre les plaintes. « Je ne te demande pas de me protéger de tout. Juste de ne pas me laisser le découvrir en dernier. » L'accord est conclu ; la confiance viendra peut-être.

### underworld082.reported

**Avant (v0.2.170)**

> Le lieutenant vous laisse terminer, puis reprend un détail de votre rapport. « Tu en es sûr ? » Vous répondez. Il inscrit votre version dans la marge du registre, sans dire s'il vous croit.

**Apres (v0.2.171)**

> Le lieutenant vous laisse terminer votre rapport. Puis il revient sur un détail. « Là, tu étais sur place, ou tu répètes ce qu'on t'a dit ? » Vous lui expliquez ce que vous avez constaté vous-même. « D'accord. C'est ce que je vais écrire. » Il enregistre votre version, sans faire semblant de connaître ce qui s'est passé hors de votre présence.

### underworld082.abandoned

**Avant (v0.2.170)**

> Vous rendez au lieutenant la mission inachevée. Il lit le nom du contact, puis pose le papier à plat. « Je ne te demande pas d'aimer ce travail. Je te demande de me prévenir quand tu ne le fais pas. » La branche de la rue garde la trace de votre abandon.

**Apres (v0.2.171)**

> Vous rendez la mission inachevée. Le lieutenant lit encore une fois la fiche. « Tu pouvais me le dire avant que je te demande où on en était. » Vous lui expliquez ce qui s'est passé. Il attend que vous ayez fini. « Bon. Je vais chercher quelqu'un d'autre. La prochaine fois, préviens-moi plus tôt. » Il reprend la fiche. L'abandon reste consigné.

