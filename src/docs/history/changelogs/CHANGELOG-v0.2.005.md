# SOUPIR: The Bastion — v0.2.005

## Objectif

Corriger la degradation des deplacements entre quartiers sur les parties longues, sans reduire la memoire du monde, supprimer l'autosauvegarde, ni alterer les passages SugarCube. La cause mesuree dans la v0.2.004 etait la compression synchrone LZString executee pour la session SugarCube et pour chaque autosauvegarde apres un deplacement.

## Changements

- Nouveau codec synchrone de stockage marque `!B5Z2!` (pako/zlib deflate niveau 3, empaquetage UTF-16 en groupes de 15 bits). Il remplace seulement `LZString.compressToUTF16` et `LZString.decompressFromUTF16` aux points de stockage utilises par SugarCube.
- Conservation de toutes les donnees de jeu, de la frequence et des emplacements de sauvegarde, de `State.create`, `Engine.play`, `Config.history.maxStates` et de la reprise de session. Aucune mise en attente de la sauvegarde.
- Detection de corruption a la lecture : longueur originale, longueur compressee et empreinte du texte. Un enregistrement marque corrompu n'est pas silencieusement decompresse comme une ancienne sauvegarde.
- Compatibilite ascendante : les anciennes donnees de session, les anciens emplacements manuels et autosave en UTF16 LZString restent lisibles sur cette version. `compressToBase64` reste inchange pour l'export/import natif.
- Si la nouvelle compression echoue, ecriture dans l'ancien format LZString comme filet de securite.
- Licence MIT de pako 1.0.11 conservee dans `build/THIRD-PARTY-PAKO-LICENSE.txt`.
- Ajout de tests du format et d'un banc Chromium cible (session ancienne/nouvelle, sauvegardes manuelles et automatiques, corruption, 8 emplacements, comparaison temporelle).
- Actualisation du smoke navigateur historique v220 : le test attend la fin du verrou de transition entre deux clics. Aucun changement des verrous du gameplay.

## Performances (Chromium isole, medias alleges, Web Storage simule, personnage cree, autosave active)

Mediane des cinq derniers deplacements apres le premier trajet d'initialisation, sur la meme graine et les memes etats :

| Jour | Ancien LZString | Nouveau codec | Gain relatif |
| --- | ---: | ---: | ---: |
| 1 | 303,9 ms | 104,1 ms | 65,7 % |
| 60 | 505,1 ms | 137,7 ms | 72,7 % |
| 180 | 599,3 ms | 171,3 ms | 71,4 % |

Le temps continue a augmenter avec les donnees de la partie ; l'optimisation diminue fortement son cout, mais ne l'annule pas. Ces chiffres ne sont pas directement comparables au benchmark de Claude en HTTP ou sur Android.

## Compatibilite et vigilance

- **Sens de migration :** v0.2.005 lit les sessions et emplacements de v0.2.004. L'inverse n'est pas garanti : la v0.2.004 ne connait pas le nouveau marqueur. Faire une sauvegarde de secours avant de revenir a une version precedente.
- La reprise `State.restore()` avec stockage conserve a ete testee en Chromium isole. Le vrai rafraichissement HTTP F5 apres fermeture et redemarrage du navigateur, ainsi qu'Android, doivent encore etre verifies sur un appareil/environnement autorisant ces tests.
- Aucun changement de regle narrative, de population, de Liste des Bruleurs, de contenu ou de format de sauvegarde v3 au niveau du jeu.

Voir `QA-v0.2.005.md` pour les preuves et limites de test.
