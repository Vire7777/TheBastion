# SOUPIR: The Bastion — 0.2.177 — Avant / Après (FR)

Réécriture de scènes existantes exclusivement. Aucun nouvel événement, indice, témoin, acte de jeu, vote ou effet économique.
Base intacte : 0.2.176.

## Audiences : argent dû, autorisations et appel

### `council.hearings.result.fine.partial`

**Avant :**

Pour {charge}, l’amende s’élève à {total} jetons. Vous en versez {amount}. Le greffier écrit {remaining} dans la colonne des sommes dues et pousse le registre vers vous pour que vous puissiez vérifier.

**Après :**

Pour {charge}, le Conseil fixe l'amende à {total} jetons. Vous en versez {amount} ; {remaining} restent dus.

Le greffier tourne le registre vers vous.
— Regardez la dernière colonne.
— Je la vois.
— Alors vous savez ce qu'il reste à payer. Je préférerais vous annoncer autre chose, mais je n'ai pas d'autre chiffre à écrire.

### `council.hearings.result.fineAndRestriction.partial`

**Avant :**

Pour {charge}, l’amende est de {total} jetons. {amount} sont prélevés, {remaining} restent dus et vos autorisations sensibles sont révoquées. « L’argent pourra attendre », dit le greffier. Il vous tend d’abord la liste des permis perdus.

**Après :**

Pour {charge}, la sanction est de {total} jetons et s'accompagne de la révocation des autorisations sensibles. {amount} jetons sont prélevés ; {remaining} restent à payer.

Le greffier vous tend d'abord la liste des permis concernés.
— Et la dette ? demandez-vous.
— Je viens de l'écrire. Elle ne disparaîtra pas pendant que vous lisez le reste.
Il garde le registre ouvert devant vous.

### `council.hearings.result.appealRefunded`

**Avant :**

Le Conseil revient sur sa décision. Le greffier vous rend les {amount} jetons encaissés, sans un mot d’excuse.

**Après :**

Le Conseil revient sur sa décision. Le greffier compte les {amount} jetons précédemment encaissés et les repousse vers vous.

— C'est tout ? demandez-vous.
— C'est la somme qu'on vous devait.
— Ce n'est pas ce que je demandais.

Le greffier baisse les yeux vers son registre. L'argent vous est rendu. Il ne présente pas d'excuses.

## Secours collectifs : distinguer le vote de l'aide réellement reçue

### `council.affairs097.decision.housing.approved`

**Avant :**

Le Conseil a reconnu la détresse de ces foyers. {count} aides en jetons sont réellement parvenues aux personnes concernées, prélevées sur d’autres habitants volontaires. Aucun nouveau logement n’a été créé.

**Après :**

Le Conseil a reconnu les difficultés de ces foyers. Des habitants ont accepté de contribuer, et {count} aides en jetons sont réellement arrivées aux personnes concernées.

Il faut être précis : des jetons ont changé de mains, pas des logements. Aucun nouveau toit n'a été créé par cette décision. Mais, cette fois, l'aide ne s'est pas arrêtée à une signature.

### `council.affairs097.decision.housing.declined`

**Avant :**

Le Conseil n’a pas accepté de solliciter d’aide en jetons pour ces foyers. La demande reste au registre ; aucune contribution n’a été transférée.

**Après :**

Le Conseil refuse de solliciter des contributions en jetons pour ces foyers. Le greffe conserve la demande et la décision.

Il y a donc une réponse dans le dossier. Mais pas de versement : aucun habitant concerné n'a reçu de jetons au titre de cette mesure. Dire « affaire traitée » ne changerait rien à cette dernière ligne.

### `council.affairs097.decision.housing.blocked`

**Avant :**

Le Conseil a accepté le principe d’une aide aux foyers, mais aucune contribution n’a pu être transférée au moment de l’exécution. Pas de jetons reçus. La décision reste inscrite.

**Après :**

Sur le principe, le Conseil a dit oui à une aide pour ces foyers. Quand il a fallu passer des mots aux jetons, aucune contribution n'a pu être transférée.

La décision favorable demeure inscrite. Aucun jeton, pourtant, n'est arrivé aux personnes concernées par cette mesure. Sur le papier, un accord ; dans les faits, pas de versement.

### `council.affairs097.decision.labor.approved`

**Avant :**

Le Conseil est intervenu dans les retenues de salaire documentées. {count} blocages ont été levés. Le greffe note la fin des retenues, sans prétendre que les salaires manquants ont déjà été versés.

**Après :**

Le Conseil est intervenu dans des retenues de salaire documentées. {count} retenues encore actives ont été levées.

Le greffe peut écrire « retenue terminée » dans les dossiers concernés. Pas « salaire remboursé ». Ce ne sont pas les mêmes mots, et pour les travailleurs concernés, ce ne sont pas les mêmes jetons.

### `council.affairs097.decision.labor.declined`

**Avant :**

Le Conseil a refusé d’intervenir sur les pertes de revenus. Aucune retenue documentée n’est levée par cette décision. Le dossier revient au registre.

**Après :**

Le Conseil refuse d'intervenir dans les pertes de revenus signalées. Aucune retenue de salaire documentée n'est levée par cette décision.

Le dossier retourne au registre avec une réponse officielle. Il serait facile de confondre la fin de la procédure avec la fin du problème. Pour les revenus perdus, rien n'a changé ici.

### `council.affairs097.decision.labor.blocked`

**Avant :**

Le Conseil a voté une intervention, mais aucune retenue salariale encore active ne pouvait être levée au moment de l’exécution. Les pertes de revenus constatées ne sont pas réparées par un vote.

**Après :**

Le Conseil vote une intervention sur les retenues de salaire. Au moment de l'exécuter, aucune retenue encore active ne peut être levée.

La mesure a été approuvée. Elle n'a pas débloqué de salaire. C'est embarrassant à écrire en toutes lettres ; le greffe doit pourtant distinguer ce qui a été voté de ce qui a réellement changé.

## Enquête sur les médicaments : huit réponses de témoins, sans nouvel indice

### `council.investigator.advanced.borrowedMedicine.answer.medic.parcel`

**Avant :**

« Le paquet, oui, c'est moi qui l'ai fait. » Les mains reviennent se poser sur les genoux. « Pour qui ? Ça, vous ne l'aurez pas. »

**Après :**

— Le paquet ? Oui, c'est moi qui l'ai préparé.
Vous demandez pour qui.
— Voilà. C'est toujours là que vous revenez.
Le soignant s'interrompt, puis reprend plus calmement :
— Écrivez que je l'ai préparé. C'est vrai. Le nom, je ne vous le donnerai pas.

### `council.investigator.advanced.borrowedMedicine.answer.medic.patient`

**Avant :**

Un long moment passe, les yeux sur le registre. « Oui. J'ai donné le traitement. Je savais que ce nom n'était pas sur la liste. Alors, vous allez écrire quoi ? »

**Après :**

Le soignant garde les yeux sur le registre.
— Oui, j'ai donné ce traitement. Je savais que le nom du patient n'était pas sur la liste.
Vous demandez s'il souhaite corriger sa réponse.
— Corriger quoi ? Ce que j'ai fait, ou ce que je viens de vous dire ?
Un silence.
— Non. Notez-le comme ça.

### `council.investigator.advanced.borrowedMedicine.answer.porter.shift`

**Avant :**

« Un petit paquet. Emballé. J'ai pas regardé dedans. Ça sortait de la réserve médicale. » Le regard suit votre plume. « Écrivez aussi que j'ai pas regardé. »

**Après :**

— Un petit paquet. Emballé. Il sortait de la réserve médicale.
— Vous savez ce qu'il contenait ?
— Non. Je l'ai transporté, pas ouvert. Ça fait une différence, non ?
Le porteur suit votre plume pendant que vous notez sa réponse.
— Et écrivez que je n'ai pas regardé dedans. Pas seulement que j'avais le paquet.

### `council.investigator.advanced.borrowedMedicine.answer.porter.sale`

**Avant :**

« De la revente ? J'ai vu ni acheteur ni rendez-vous. Et au marché, rien, pas un bruit. » Un haussement d'épaules. « J'dis pas que c'est impossible. J'dis que j'ai rien. »

**Après :**

— De la revente ? Je n'ai vu ni acheteur ni rendez-vous. Au marché, personne ne m'en a parlé.
Vous demandez si cela aurait pu se faire à son insu.
— Ça aurait pu, oui. Vous voulez que je dise quoi ? Que c'est impossible ? Je n'en sais rien.
Le porteur hausse les épaules.
— Mais de preuve, je n'en ai pas. Ça, vous pouvez l'écrire.

### `council.investigator.advanced.borrowedMedicine.answer.patient.debt`

**Avant :**

« On m'a dit que je pouvais travailler. Et que j'avais déjà trop de dettes pour les médicaments rares. » Les mains restent serrées entre les genoux. « Les dettes, ça, ils les ont bien regardées. »

**Après :**

— On m'a dit que je pouvais encore travailler. Que mon état n'était pas assez grave pour les médicaments rares.
Vous demandez si c'était la seule raison.
— Non. Il y avait aussi ma dette.
Le patient serre les mains entre ses genoux.
— Ça, ils l'ont trouvée tout de suite dans le registre. Je vous la laisse, ma dette. Vous pouvez la regarder autant que vous voulez.

### `council.investigator.advanced.borrowedMedicine.answer.patient.treatment`

**Avant :**

« Cette nuit-là, oui. On m'en a apporté, sans passer par le bureau. » La voix baisse. « Il fallait que je les refuse ? »

**Après :**

— Après le refus ? Cette nuit-là, on m'a apporté des médicaments sans passer par le bureau.
Le patient baisse la voix.
— Vous me demandez ce que j'ai fait. Je ne les ai pas refusés.
Puis, sans vous laisser reprendre :
— Il fallait que je refuse le traitement aussi ? C'est ça que vous vouliez entendre ?

### `council.investigator.advanced.borrowedMedicine.answer.clerk.ledger`

**Avant :**

« Là. Cette ligne a été reprise après le comptage. » L'ongle suit les chiffres. « Proprement. Quelqu'un a pris son temps. On ne fait pas ça d'un coup de plume maladroit. »

**Après :**

Le commis vous montre une ligne du registre.
— Elle a été reprise après le comptage. Regardez l'écriture : c'est propre.
— Une erreur corrigée ?
— Peut-être. Mais pas une plume qui a glissé. Quelqu'un s'y est appliqué.
Il vous laisse examiner les chiffres sans désigner de coupable.

### `council.investigator.advanced.borrowedMedicine.answer.clerk.priority`

**Avant :**

Quelques pages suffisent pour retrouver le nom de l'ouvrier. « Dette en cours. État jugé non critique. D'où le refus. » Le doigt reste posé sur la ligne, comme si vous alliez contester la lecture.

**Après :**

Le commis retrouve le nom de l'ouvrier après quelques pages.
— Dette en cours. État jugé non critique. Traitement refusé.
Vous lui demandez si ces mots suffisent à expliquer la décision.
— Je vous lis ce qui est écrit. Je ne vous dis pas que c'est juste.
Son doigt reste posé sur la ligne.
