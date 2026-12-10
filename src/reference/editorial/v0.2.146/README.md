# Passe narrative v0.2.146

Ce dossier conserve **63 textes source complets** et leurs quatre langues, avant et après.

`AVANT_APRES.json` contient pour chaque entrée : histoire, scène, choix ou variante, fichier source et numéro de ligne, texte FR/EN/ES/HU d'origine, texte FR/EN/ES/HU réécrit. Les séquences `\n` dans les fichiers narratifs sont des séparateurs de paragraphes, qui sont transformés en vrais sauts de ligne par `build-living-stories.mjs`.

Toutes les lignes `TEXT` et `RESULT` des six histoires sélectionnées ont été modifiées. Les identifiants, `STORY`, `SCENE`, `CHOICE`, `VARIANT`, `TITLE`, `NAME`, `LABEL`, délais, effets, règles et assets sont inchangés. Les traductions sont vérifiées pour leur structure et leur rendu, mais demandent encore une relecture par des locuteurs natifs avant publication commerciale.

Commande de contrôle : `node src/tests/qa-narrative-rewrite-146.mjs` depuis le répertoire racine du projet.
