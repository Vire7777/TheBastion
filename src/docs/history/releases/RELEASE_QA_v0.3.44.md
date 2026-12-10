# QA — SOUPIR: The Bastion v0.3.44 CANDIDATE

| Domaine | Résultat |
|---|---|
| Version de base | 0.3.43 candidate, SHA source cba043d24a2c55a94bf37342567b7f2764d0fc0961144684907cf8c58c9aec46 |
| Changement runtime | `BLUR_DEFAULT: "off" -> "medium"` |
| Nouvel utilisateur / aucun réglage enregistré | `medium`, 3 px, Options sélectionne « Medium (3 px) » |
| Choix explicite « Aucun » | `off`, 0 px ; recharge via `Setting.save()` et `Setting.load()` : `off` conservé |
| Autres niveaux | Inchangés : 1/3/6 px |
| Options / images | Seuls les décors sont floutés ; le texte demeure net |
| Node options ciblées | 2 PASS, 0 FAIL |
| Node expéditions (non-régression) | 1 PASS, 0 FAIL |
| Chromium flou / persistance | 1 PASS, 0 FAIL |
| Chromium expéditions | 1 PASS, 0 FAIL |
| Chromium menu latéral | 11/11 PASS |
| Analyse JavaScript | 570 modules, 0 erreur de syntaxe / d'ordre de chargement |
| Assets runtime | 103/103 |
| Traductions | 52 856 valeurs / 13 214 clés / 4 langues PASS |
| Reconstruction Tweego | 2 compilations, SHA HTML identiques : b4cc6bd4b9cc72c7f4cae2697b9ed53bedfaf016ed53798709636d3dc4594aeb |
| Suite complète Node | NON REJOUÉE pour cette livraison (2 902 tests existants) |

Test navigateur : `node src/tests/browser-blur-default-344.mjs build/SoupirTheBastion.html qa/blur344`. Copie d'écran d'Options et preuve JSON dans l'archive QA. Les tests de menu / expéditions sont des régressions de la v0.3.42 et v0.3.43.

P1 de confiscation des lots d'eau de mycélium connu et non corrigé. Les sauvegardes historiques réelles et Android physique ne sont pas testés.
