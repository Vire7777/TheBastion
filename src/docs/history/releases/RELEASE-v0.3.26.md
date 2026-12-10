# SOUPIR: The Bastion — v0.3.26

## Correction : affichage des consommations dans l’inventaire

Base : sources officielles complètes v0.3.25.

- Un ancien résultat mémorisé (`inventoryResult` ou `survivalState.lastConsumptionResult`) ne s’affiche plus automatiquement en bas de l’inventaire lors de son ouverture.
- Lorsque le joueur boit une flasque, mange une ration ou consomme une portion de Ronde, le retour de l’action passe par la fenêtre commune « Résultat de l’action », avec fermeture explicite.
- Deux consommations successives produisant la même phrase génèrent chacune leur fenêtre, sans être confondues avec l’ancienne réponse du moteur.
- Le résultat est noté pendant la transaction du clic, sans rejouer la consommation ni modifier une seconde fois les ressources.
- Les effets existants de faim, soif, éventuelle intoxication et temps écoulé sont préservés.
- Les anciennes sauvegardes restent utilisables : les messages historiques conservés dans les variables ne sont plus affichés inutilement.

## Validation

- Chromium `inventory326` : ancienne note masquée ; eau deux fois ; ration ; Ronde ; une unité retirée par action ; une seule fenêtre par clic ; aucune répétition intempestive.
- Chromium `action319`, `action318`, `ui317`, `survival083` : tests de non-régression.
- Tweego 2.1.1, JavaScript, ressources, licences audio et traductions.
- Suite complète Node 16 tranches : résultats consignés dans le rapport QA livré.

Aucun changement des règles de jeu, de probabilités ou d’équilibrage.
