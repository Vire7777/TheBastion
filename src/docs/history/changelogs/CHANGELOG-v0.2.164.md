# v0.2.164 — humanisation narrative, cinq événements

# SOUPIR: The Bastion — rapport de livraison v0.2.164

## Origine et objectif

Reprise **exclusivement** sur les sources intégrales de la v0.2.163, SHA-256 `735d9e07b694e8473d26f7a244681e2206e78184fa7bbf512f5754baa71a6a3f`. Le travail antérieur (19 événements sur les 46 ciblés, carrières, livres et ressources) a été conservé. La réécriture vise à transformer des résumés de quêtes en scènes d'individus : colère, maladresse, peur, désaccord, contradictions, humour du quotidien, sans allonger systématiquement ni rendre tous les protagonistes sympathiques.

## Événements contextualisés réécrits (5)

- **034 — `upper_private_dinner_announcement`** : suites du dîner clandestin, cinq résultats politiques réellement distincts (profiter de l'information, prévenir des habitants, vendre le secret, transmettre au Conseil, se taire). Réactions adaptées aux mesures variables eau/outils/nourriture. La mesure n'est pas présentée comme exécutée si seule une annonce existe.
- **035 — `upper_mycelium_wall_follow`** : voisins aux préoccupations contradictoires, contamination du mur, suites distinctes selon évacuation, confinement, brèche et dissimulation. Ne pas confondre confinement et guérison.
- **036 — `upper_empty_room_return`** : ancien occupant cherchant les lettres, éventuel mensonge démasqué, lettres rendues, vendues, vérité exposée ou porte fermée. La personnalité du visiteur dépasse l'objet de quête.
- **037 — `upper_empty_room`** : visite du logement, propriétaire pressé et indices de vie antérieure, réponses aux choix et aux échecs sans récompenses inventées.
- **038 — `upper_mycelium_wall`** : conserve l'ouverture déjà réussie ; améliore inspection, dénonciation, tentative de réparation, échec et avertissement des voisins.
- **039–040 — contrôles éditoriaux** : cohérence des mesures eau/outils/nourriture et égalisation exacte des substitutions dynamiques dans les quatre langues avec réduction des répétitions de nom.

Les 5 événements ont chacun un checkpoint cumulatif dédié dans la Bibliothèque et un historique de textes avant/après ; les corrections transversales ont leurs propres checkpoints. **24/46 événements contextuels ciblés terminés, 22 restants.** La pègre et le Conseil ne sont toujours pas intégralement réécrits. Les 50 histoires persistantes ne sont pas remises en chantier sans raison.

## Intégrité

- 4 fichiers JavaScript de **traduction uniquement** et `src/version.json` changés par rapport à la v0.2.163 avant ajout des références éditoriales ; **aucun changement de logique de simulation, d'identifiants, de routage ou d'équilibrage**.
- **32 clés et 128 valeurs** effectivement différentes sur les langues FR, EN, ES, HU. Clés localisées invariantes et multisets de variables dynamiques égaux.
- Compilation Tweego/SugarCube 2.1.1 / 563 modules JS : **PASS**.
- i18n complet : 12 877 clés x 4 langues = 51 508 valeurs : **PASS**.
- Tests Node Conseil/civisme : **233/233 PASS**.
- Tests Node ciblés district haut / logement / mycélium : **84 PASS, 2 FAIL sur 86**. Ces deux mêmes échecs ont été reproduits sur la v0.2.163 **intacte**, avec le même filtre : (a) `v090 finishing: version and delivered mycelium water are canonical in all languages` (apostrophe typographique différente dans une traduction de la pègre) ; (b) `v115 art and learning: public bench cannot reach supplies locked in former housing` (assertion de stockage public). Ils ne viennent pas de la réécriture et n'ont pas été corrigés en changeant les mécaniques.
- Chromium : `politics099` et `street080` sur HTML recompilé v0.2.164 : **PASS**.
- Validation du checkpoint final sur une extraction propre de la v0.2.163 complète, avec contrôle des empreintes : **PASS**.

Non exécutés : les 2 852 tests Node au complet, toutes les nouvelles branches en navigation Chromium, recharge native après F5, Android physique. La validation technique ne remplace pas la relecture littéraire ; les 32 textes français avant/après sont livrés en entier.

## Comment reprendre

La prochaine base intégrale est `SOUPIR_The_Bastion_src_v0.2.164.zip`. Le checkpoint de livraison est cumulatif et indépendant des étapes 034–040. Son script `restore_checkpoint.py` exige une extraction complète v0.2.163, vérifie l'empreinte de chaque fichier cible et refuse d'écraser un fichier inconnu. Reprendre sur les 22 événements restant à améliorer, puis sur les textes de carrière du Conseil et de la pègre.
