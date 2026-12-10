# SOUPIR: The Bastion — v0.1.220

## Portée

Patch ciblé sur les trois dernières régressions de persistance rapportées dans le contre-audit ; aucun contenu narratif, PNJ, graphique, audio ou équilibrage modifié. Base : v0.1.219. Format des sauvegardes : **v3**, révision interne de schéma **2**, inchangés.

### 1. Boutons remplacés pendant un clic dans une modale

- `javascript/40-world/10-world-system.js` : `GameModal.open` reconnaît un contrôle actif **en phase capture du clic, avant le handler métier**. Si le bouton est remplacé par un re-render (ration mangée dans l'inventaire), le traitement après le handler ne dépend plus de `overlay.contains(control)` ; il peut donc committer le moment SugarCube.
- Un changement de passage ou un commit déjà effectué pendant l'action continue d'empêcher un second snapshot. Les titres et autres zones non interactives ne produisent toujours aucun commit.
- Vérifié dans SugarCube 2.30 réel avec un bouton détruit/recréé au cours de son propre clic ; passage inchangé, état enregistré une fois.

### 2. IDB plus récent qu'un conteneur local encore existant

- `javascript/10-core/00-core-utils.js` : chaque sauvegarde native v3 reçoit une valeur additionnelle `bastionWriteSequence`, monotone dans la session, intégrée à la sauvegarde par le hook officiel `Config.saves.onSave`. Les anciennes v3 sans champ restent lisibles.
- `javascript/10-core/00-durable-saves.js` : les copies IDB contiennent un résumé des dates/séquences des slots et de l'autosave. Si un arrêt brutal a fait revenir `localStorage` à une ancienne version alors qu'IDB contient une copie manifestement plus récente, le jeu propose la récupération **même si `soupir-the-bastion.saves` existe**.
- Si les deux copies contiennent des slots dont certaines versions sont plus récentes et d'autres plus anciennes, elles ne sont **jamais fusionnées ni remplacées automatiquement**. La comparaison refuse les cas ambigus.
- Les copies IDB v218 sans métadonnées restent récupérables si la clé principale manque, mais ne peuvent pas être déclarées plus récentes qu'un conteneur non vide.
- Confirmation au moyen de la **modale du jeu**, sans `window.confirm` (potentiellement non géré dans certaines WebView). Avant restauration, état, checksum et stockage principal sont revérifiés ; aucun conteneur existant n'est écrasé sans action volontaire.

### 3. « Tout supprimer » et suppression de slots

- L'objet `Save` de SugarCube 2.30 est gelé (`Object.freeze`). Le code écoute donc **les véritables boutons natifs** de suppression du menu en phase capture (`#saves-clear` et `#saves-delete-*`) sans essayer de réécrire les méthodes internes du moteur.
- Avant le clic de suppression, un marqueur durable d'intention de suppression est écrit dans `localStorage` pour empêcher qu'une ancienne copie ne ressuscite des slots. Après l'action, l'IDB reçoit soit le nouveau conteneur de sauvegardes, soit une **pierre tombale** explicite lorsque toutes les sauvegardes sont supprimées.
- La pierre tombale et le marqueur empêchent toute proposition de restauration des sauvegardes volontairement supprimées. Le marqueur ne disparaît qu'après un enregistrement valide, intégral et achevé dans IDB.
- Limite : un script externe appelant directement `Save.clear()` ou `Save.slots.delete()` sans passer par les boutons de l'interface ne déclenche pas le marqueur automatiquement ; le code appelant doit explicitement invoquer `setup.SaveSystem.Durable.markDeletion()`. En outre, aucun stockage web ne garantit une écriture durable en cas de coupure instantanée d'alimentation.

## Contrôles

- Nouveaux tests JavaScript : `tests/suites/audit-save-recovery-220.test.mjs` (7 scénarios).
- Régression Chromium réel, navigateur isolé : action qui se détache pendant le clic + snapshot unique ; contrôle de suppression native SugarCube (stockage simulé, **pas** WebView Android).
- `tests/browser-save-reload.mjs` : correction de la portée lexicale de `Save` pour le contrôle IDB (`SugarCube.Scripting.evalJavaScript`) ; vérification du numéro d'écriture et du bouton « Tout supprimer » sur une vraie origine HTTP (à réexécuter sur Windows).
- Procédure Android : `docs/history/qa-audits/ANDROID-SAUVEGARDES-QA-v220.md`.

**Limites de validation :** Chromium isolé injecte le jeu dans `about:blank` avec un faux Web Storage parce que la politique du navigateur géré bloque les URLs locales. Cela valide le véritable SugarCube et le DOM, mais **ne prouve ni F5 persistant ni résistance à SIGKILL sur une WebView physique**. Le dernier F5 réel réussi communiqué par l'auteur concerne la v0.1.209 ; le F5 v0.1.220 reste à exécuter sur Windows.

## Suite narrative

Prochain objectif : v0.1.221, fondation minimale de mémoire individuelle des PNJ (index EventLedger par acteur, statuts blessé/endetté/en deuil, lien acteur→acteur, choix de casting tenant compte du passé, carnet des personnes). Suivra la première chaîne générique accident → dette → témoin, avec un scénario de 30 jours. Les nouvelles mécaniques doivent rester observables par le joueur et ne pas gonfler inutilement les sauvegardes.

## Résultat mesuré pour cette livraison

- **816 / 816 tests Node réussis** répartis en 16 groupes, tous terminés avec code de sortie 0.
- Validateur d'architecture : **332 modules, aucune erreur bloquante**.
- Compilation : **Tweego 2.1.1 / SugarCube 2.30**, succès.
- Smoke Chromium isolé (vrai DOM et moteur SugarCube) : **succès**, comprenant le bouton de modale remplacé pendant son clic, l'enregistrement exact une fois, le vrai bouton natif SugarCube « Tout supprimer » et la lecture des livres v219 sur mobile 390 px.
- Test F5 sur une vraie origine HTTP **non effectué jusqu'au bout** : le navigateur géré bloque `127.0.0.1` (`blockedByBrowserPolicy=true`). Le rapport brut est conservé dans l'espace de travail du test, pas présenté comme une réussite.
- Une simulation de survie 30 jours a dépassé la limite d'exécution : **aucun résultat longue durée revendiqué pour cette version**. Aucun mécanisme de gameplay n'a été modifié.
- Recommandation : exécuter `src/tests/test-f5-windows.bat` sur Chrome ou Edge Windows puis effectuer la recette `src/docs/history/qa-audits/ANDROID-SAUVEGARDES-QA-v220.md` sur le véritable APK, sans désinstallation.
