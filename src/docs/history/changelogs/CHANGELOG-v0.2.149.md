# SOUPIR: The Bastion — v0.2.149 (16 novembre 2026)

Base : **archive intégrale v0.2.148**. Première passe de réécriture des **événements contextuels** (hors des 50 histoires persistantes déjà finalisées).

## Périmètre littéraire

Six types d'événements contextuels révisés :

- `story_soup_floor` — *La soupe par terre* (humiliation au réfectoire)
- `story_bag_emptied` — *Videz le sac* (fouille arbitraire à la Porte)
- `story_foreman_favor` — *La faveur du contremaître* (falsification d'un registre)
- `story_not_even_there` — *Même pas là* (accusation injustifiée entre collègues)
- `story_next_newcomer` — *Le prochain nouveau* (arrivée et moqueries)
- `story_verrier_object` — *Quelque chose dans le Verrier* (examen d'un spécimen)

**43 enregistrements narratifs** (ouvertures + toutes les conclusions de ces événements), traduits indépendamment en **FR, EN, ES et HU** : **172 passages localisés**. Les titres et libellés des choix sont inchangés lorsque leur formulation était déjà claire. Les dialogues sont plus circonstanciés sans imposer une longueur identique à chaque scène.

Une correction rédactionnelle notable : *Même pas là* se déclenche dans plusieurs métiers et plusieurs quartiers ; sa nouvelle ouverture ne présuppose plus un atelier particulier.

Aucun ajout de choix, aucune modification d'éligibilité, d'effets, d'économie, de réputation, de combat, de sauvegarde ou de moteur. Les 50 histoires persistantes intégralement révisées en v0.2.148 sont préservées. Les romans, illustrations et sons restent inchangés.

## QA et reproduction

- `node src/tests/qa-context-rewrite-149.mjs` : six définitions présentes, 43 clés et 172 textes vérifiés contre le relevé avant/après, variables d'interpolation conservées.
- `node src/tests/qa-narrative-rewrite-{142..148}.mjs` : sept audits anciens réussis ; seuls les contrôles de **version autorisée** ont été étendus à v0.2.149. Le test 148 est rendu autonome par l'inclusion de son inventaire v147 jusque-là conservé uniquement dans un dossier de travail.
- Validation du JavaScript (563 modules), routes d'événements et i18n (51 268 entrées) : réussite.
- QA gate : 6/6.
- Sélection de tests Node : **300/300 réussis**, deux lots (180 puis 120), filtre `context|narrative|story|social|language|i18n`.
- Compilation Tweego 2.1.1 de la source complète : réussite.
- Chromium isolé : **6 événements × 4 langues**, 6 choix effectués et résultats affichés, vérification mobile 390 px ; réussite. L'isolement utilise un stockage simulé : aucune certification F5/Android/WebView.
- **Suite générale de 2 821 tests : non exécutée intégralement** dans cette livraison. Ne pas extrapoler les résultats historiques de la v0.2.147.

Le relevé exhaustif est `src/reference/editorial/v0.2.149/AVANT_APRES.json`. Version de reprise : **v0.2.149**.
