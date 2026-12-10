# SOUPIR: The Bastion — v0.2.148 (16 novembre 2026)

Base : **archive source intégrale v0.2.147**. Nouvelle révision littéraire exclusivement textuelle.

## Histoires persistantes : couverture littéraire achevée

Les 106 enregistrements `TEXT` et `RESULT` restés sans réécriture dans les 15 histoires partiellement revues en v0.2.142 ont été rédigés individuellement dans **les quatre langues (français, anglais, espagnol, hongrois)**, soit 424 nouveaux textes localisés. Cette passe couvre les suites, variantes conditionnelles et résultats de choix. Le registre comporte toujours **50 histoires, 119 scènes et 305 choix**, identiques quant aux identifiants, conditions, durées et effets à la v0.2.147. Le graphe JavaScript `10-living-stories-data.js` demeure identique octet pour octet.

Les 50 histoires persistantes ont désormais une **couverture éditoriale complète des 432 enregistrements `TEXT`/`RESULT`** au cumul des passes v0.2.142–148. La couverture complète ne vaut pas certification indépendante de qualité littéraire ou de traduction par des locuteurs natifs.

Pour vérifier la liste exhaustive : `src/reference/editorial/v0.2.148/AVANT_APRES.json` et `src/reference/editorial/v0.2.148/COUVERTURE_COMPLETE.json`. Les 106 formulations remplacées, dans les quatre langues, sont documentées avec leur ancien texte et leur localisation source.

## Sécurité du contenu et du jeu

Le moteur, les effets, les sauvegardes, les 3 romans, images et audios restent inchangés. Le générateur `src/build/build-living-stories.mjs` reconstruit le code localisé à partir des 11 fichiers narratifs. La suite de tests éditoriaux v142–v147 a été adaptée à la superposition de la nouvelle version de prose : elle continue à vérifier que chaque phrase correspond exactement au dernier relevé avant/après, sans effacer les contraintes de graphes ou de variables.

## Limite de couverture

Cette livraison clôt le chantier des **histoires persistantes**, mais **pas** celui de tous les textes de SOUPIR : il reste à auditer et réécrire les 102 types d'événements contextuels, les dialogues spécifiques aux métiers, au Conseil, à la pègre et les textes dynamiques et intimes. Ne pas confondre les 50 histoires persistantes avec l'intégralité du contenu narratif du jeu.
