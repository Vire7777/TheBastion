# Relecture finale des histoires persistantes — v0.2.148

Base de comparaison : **v0.2.147**.

- `AVANT_APRES.json` : 106 enregistrements narratifs, dans quatre langues, avec texte original, texte réécrit, identifiant, fichier et numéro de ligne.
- `dialogue-overrides.json` : les mêmes 106 nouvelles formulations, indexées par clé de traduction générée. Il fournit aux tests éditoriaux anciens leur version la plus récente, lorsque la phrase a été réécrite.
- `COUVERTURE_COMPLETE.json` : preuve que les 106 passages auparavant non traités ont été exactement couverts ; état cumulé des 50 histoires.
- `src/tests/qa-narrative-rewrite-148.mjs` : contrôles de concordance mot pour mot avec les sources, quatre langues, variables, et graphe inchangé.

Tous les choix et effets conservent leur logique antérieure ; aucune migration de sauvegarde.

Ne pas prendre cette passe pour une réécriture exhaustive des 102 événements contextuels ou des systèmes de dialogue hors des histoires persistantes.
