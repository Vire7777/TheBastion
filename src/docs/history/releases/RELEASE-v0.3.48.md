# SOUPIR: The Bastion — v0.3.48 CANDIDATE

Date : 22 novembre 2026  
Base exclusive : archive source intégrale v0.3.47 CANDIDATE, conservée intacte.  
Périmètre : besoins vitaux pendant les expéditions du joueur uniquement.

## Problème observé

Une expédition de récolte des Rondes à risque extrême a abouti à un rapport de catastrophe, 24 h dehors, 4 jetons, blessure grave et maladie. Un transfert à l'infirmerie a suivi. Le code révélait qu'après une expédition, `endNeedRanges(outcome)` remplaçait artificiellement les niveaux de faim, soif et fatigue. Une catastrophe imposait respectivement 82–98, 84–99 et 82–98 sur 100. Le contrôle critique lancé immédiatement après pouvait déclencher un effondrement sans rapport avec les niveaux au départ.

## Modification

1. `beginPlayerExpedition` mémorise les trois besoins au départ dans `activeRun.startNeeds`, sérialisable avec la sauvegarde.
2. `advanceExpeditionTime` fait toujours avancer le monde du temps réel de la mission, mais ne réinitialise plus les besoins à des fourchettes arbitraires. Il n'autorise aucune hausse par rapport au départ ; une éventuelle diminution légitime reste possible. L'état de suspension est rétabli même si l'horloge lève une exception.
3. Les blessures provoquées par les choix d'expédition conservent leurs dégâts de santé et stress, mais n'ajoutent plus la fatigue immédiate habituelle.
4. Une maladie contractée dans une expédition conserve ses effets sur la santé, le stress et la persistance de la maladie, mais n'ajoute pas faim, soif ou fatigue pendant cette expédition. Une maladie existante n'ajoute pas non plus de fatigue passive pendant le trajet.
5. Hors expédition, les besoins et les conséquences habituelles d'une blessure ou maladie ne changent pas.
6. Le stress déjà lié aux résultats de chaque choix reste inchangé : exceptionnel −2, réussite −1, partiel +2, échec +6, catastrophe +11, auxquels peuvent s'ajouter les effets des blessures ou maladies.

## Ce qui reste inchangé

- Durée réelle, calendrier, PNJ, équipage, récompenses, incidents, probabilités, conséquences des blessures/maladies, pénalités de santé, logique de sauvetage à l'infirmerie pour de véritables dangers médicaux.
- Multiplicateur de rémunération en catastrophe (0,20), qui explique les 4 jetons de la capture : aucun rééquilibrage salarial.
- Présentation des rapports d'expédition, compétences utiles, styles de boutons, fermeture de la cour, flou par défaut et corrections précédentes.
- Livres, Living Stories, traductions et ressources graphiques/audio.

## Compatibilité

Les parties déjà engagées avant v0.3.48 ne possèdent pas `activeRun.startNeeds` : le code utilise alors les besoins présents à l'instant du retour, plutôt que d'inventer des valeurs de départ. Il n'est pas possible de reconstituer des besoins déjà altérés dans une ancienne sauvegarde. Les besoins élevés préexistants et les graves atteintes de santé restent des dangers réels.

Voir `RELEASE_QA_v0.3.48.md` pour la validation et ses limites. Statut CANDIDATE jusqu'à essais complémentaires avec anciennes sauvegardes réelles et sur Android physique.
