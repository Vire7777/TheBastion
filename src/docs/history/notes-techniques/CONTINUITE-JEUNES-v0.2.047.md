# SOUPIR — continuité des histoires de jeunes (v0.2.047)

Ce correctif emploie les modules existants `YouthLives209`, `NarrativeAftermath017`, `TwoPerspectives018`, `WitnessTrails020`, `NPCStoryBridge247`, `EventLedger` et le moteur de conversations. Aucune seconde population ni archive de vérité parallèle n'a été introduite.

## Après une Liste

Une histoire de travail partagé ou de conflit entre deux mineurs peut être interrompue si les Brûleurs emmènent l'un d'eux. Quatre jours plus tard, le survivant peut connaître un changement de perspective. Le fait est journalisé comme `companionAftershock` si le survivant est encore au Bastion et présent; une expédition suspend la suite. Les textes ne disent jamais que l'emmené est mort, ne prétendent pas connaître sa destination et ne supposent pas qu'il était un ami s'ils étaient adversaires.

Un personnage survivant peut en parler avec ses propres mots, après quoi la connaissance est accordée au joueur; ni la préparation du bouton ni le calcul de la réplique ne donnent l'information. Les réponses varient selon le rôle et le passé effectivement enregistré.

## Quand un épisode a déjà été raconté

La propriété temporaire `youthLives209.spoken` stocke `personId:episodeId -> day` et élimine les clés après trois jours. Elle évite un second récit par le même protagoniste à la même journée. Elle ne bloque **pas** la démarche distincte qui consiste à demander à un premier témoin où chercher le second : les tests de `WitnessTrails020` ont décelé cette régression pendant le travail, qui a été corrigée avant livraison.

## Rumeur n'est pas témoignage

Seuls les incidents que `YouthLives209.publishRumour` a déjà publiés peuvent circuler dans une conversation ordinaire locale. Le lecteur n'en devient informé qu'après le rendu du texte. Un nom mentionné dans une rumeur n'est ni une preuve de culpabilité ni une lecture omnisciente du moteur.

## Quatre langues

Les voix restent distinctes en français, anglais, espagnol et hongrois. Les remarques génériques passent de trois à cinq variantes par tonalité et sujet, sans mariage, famille, confidence ou disparition inventés.

## Limites

La réécriture ne certifie ni une campagne humaine de 45 jours, ni les biographies M3 de tous les jeunes, ni une absence absolue de fuite dans les autres systèmes. Les tests d'intégration sont archivés; la simulation longue a été interrompue par la limite d'exécution après le jour 60.
