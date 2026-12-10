# QA — SOUPIR: The Bastion v0.3.51 CANDIDATE

- **Base exacte** v0.3.50 SHA-256 `2e00d8b8f89fa2ac87d866fc8b093b54c605fd0fd57aa3ae36f5106bc5b6aa81`, sans modification de l'archive originale.
- **Suite Node intégrale : 2 921 / 2 921 PASS** ; 16 shards, zéro échec après ajout des six empreintes de provenance. Le premier passage a révélé **une seule erreur documentaire** (images nouvelles non attribuées), corrigée, puis groupe relancé : 182/182 PASS.
- **Référentiel du bestiaire v0.3.50** : 15 noms et neuf entrées Haven identiques, succès ; vérifier `qa/check-bestiary-351.log`.
- **Nouveau moteur de mission V2** : contrôles statiques PASS pour 15 espèces, six décors WebP, modes, saisie unique des ressources, Orientation 1–5 et position du camion.
- **Validation JavaScript** : 573 modules, zéro module manquant, zéro violation d'état direct, 109 ressources runtime, zéro erreur de syntaxe.
- **Traductions existantes** : 52 856 entrées, 13 214 clés, quatre langues et placeholders PASS. Les scènes V2 disposent de détails littéraires FR/EN seulement ; ES/HU localisé génériquement pour l'instant.
- **Tweego 2.1.1** : deux compilations consécutives identiques au bit près ; empreinte dans le manifeste de livraison.
- **Chromium V2** : 168 cartes connectées contrôlées (25–45 cases, goulots) ; orientation 1 vs 5 sans révélation des icônes ; informations débloquées après choix ; collecte unique ; transport de blessés, dépôt et secours ; trajet camion aller/livraison/retour et abandon ; six thèmes de décor ; zéro mutation de `State.variables` dans les essais ; PASS. Captures dans `qa/browser351/`.
- **Régressions navigateur existantes PASS :** Sidebar v342 (11/11 tailles), dépôt fermé v343, compétences v345 (FR/EN/ES/HU 12/12), couleur des choix v346, flou moyen v344, blessures/fatigue sur 24h v348, forge v346. Un essai de couleur de bouton a été instable à cause d'un survol/état de transition ; la relance isolée a réussi. Le test v348 avait une liste de versions admissibles arrêtée à 0.3.49 ; seul ce garde de test a été élargi à 0.3.51, puis le scénario complet a réussi.
- **Périmètre** : diff détaillé comparé à la source v0.3.50 disponible dans `qa/source-diff-351.json`, aucune suppression de fichier.
- **Limites :** pas de test sur appareil Android réel ; pas de sauvegarde/rechargement de l'essai TEST ; pas de remplacement des missions officielles. Ce n'est pas une version OFFICIELLE.
