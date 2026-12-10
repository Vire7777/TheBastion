# SOUPIR: The Bastion — Corrections du contre-audit v0.1.212

**Base :** v0.1.211. **Version livrée :** v0.1.212. **Moteur :** Tweego 2.1.1 / SugarCube 2.30.0. **Format de sauvegarde :** v3, inchangé.

## N4 — Enregistrements inutiles dans les modales

Ancien comportement : un clic remontant à l'overlay de la fenêtre appelait `setup.SaveSystem.commitActiveState()` même s'il visait un simple texte, titre ou conteneur. Cette opération crée un moment SugarCube et comprime la population des PNJ ; si le clic avait lui-même provoqué un commit ou une navigation sur le **même** passage, un second commit pouvait suivre.

Nouvelle politique dans `src/javascript/40-world/10-world-system.js` :

- Un clic sur du texte ou une surface non interactive ne demande **aucun** enregistrement.
- Un contrôle actif dans la fenêtre (bouton, lien, champ et carte PNJ interactive) conserve la synchronisation vers la session SugarCube.
- Le moment SugarCube précédant l'action est relevé en capture : lorsqu'un callback a déjà créé un moment par commit ou navigation, l'overlay n'en crée pas un deuxième.
- Les confirmations enregistrées à l'ouverture (`persistOnOpen`), le règlement à la fermeture d'une conversation et les sauvegardes manuelles dans les fenêtres restent disponibles. Aucun passage n'est rejoué pour forcer la sauvegarde.

**Mesure fonctionnelle en vrai SugarCube/Chromium :** clic sur le titre d'une modale : **0 commit** (auparavant 1) ; clic sur un bouton mutateur : **1 commit** ; clic sur un bouton dont le gestionnaire commet déjà : **1 commit total** (auparavant 2). Ces valeurs sont des **nombres d'enregistrements**, pas une mesure extrapolable en millisecondes sur Android. Les autres causes de compression à chaque changement de passage restent à analyser séparément.

## P8 — Mort du coupable avant la déduction

Le tueur reste le même PNJ persistant : il n'est jamais remplacé par un nouveau prêcheur à sa mort.

- `setup.NPCState.markDead` avertit `setup.SerialKiller.onNPCDeath` après le décès confirmé.
- Si le défunt est le meurtrier de l'intrigue active ou déjà identifié, celle-ci est clôturée une seule fois (`status: "closed"`, `outcome: "killerDead"`, date du décès) ; **les corps déjà découverts et tous les indices sont conservés**.
- Aucun nouveau corps n'est généré ; un ancien événement de découverte ne peut plus faire avancer le compteur après la clôture.
- Au chargement d'une ancienne partie v3 où le coupable est déjà mort mais où l'intrigue est encore ouverte, `SerialKiller.ensure` normalise ce cas lors de son prochain accès.
- Le panneau du Conseil indique que la série s'est interrompue, avec un texte distinct selon que le joueur avait réellement identifié le tueur ou non. **Pas de nom révélé sans preuves**, et pas de bouton de déduction impossible.
- Textes disponibles en **anglais, français, espagnol et hongrois**. Aucun ajout d'effet sur la réputation, de récompense ou de mort supplémentaire.

## Tests

- **755/755 tests JavaScript**, en 12 groupes, 0 échec ; 7 tests ciblés N4/P8 ajoutés (`src/tests/suites/audit-counteraudit-212.test.mjs`).
- Vérification architecture/manifeste et syntaxe : réussite, 329 modules JS déclarés, 13 quartiers standards.
- Compilation Tweego 2.1.1 / SugarCube 2.30.0 : réussite.
- **Smoke Chromium isolé : réussite**, y compris un test DOM réel des commits des modales et de la clôture de l'intrigue, et les tests mobile 390 px.
- Stabilisation d'un ancien scénario de test : un emploi rémunéré est imposé au PNJ de l'exercice de précarité, afin que l'absence naturelle de besoin d'aide chez un PNJ tiré au hasard ne donne plus un faux échec. Aucun changement de gameplay.

## Réserves

- Le vrai F5 sur **origine HTTP persistante sous Windows** et le test sur **APK Android** n'ont pas été relancés pour la v0.1.212. Ils doivent rester dans la checklist de publication ; la validation persistante précédente concernait la v0.1.209.
- Le gain global en temps de navigation sur téléphone n'a pas été mesuré. L'amélioration ici élimine des commits précis, mais ne supprime pas tous les coûts de compression du moteur.
- Aucune simulation autonome supplémentaire de 30 jours n'a été exécutée durant cette livraison ; les 755 tests et le parcours Chromium passent.
- Les autres points encore ouverts (E6, E7, E9, S7-S10, N8-N14 restants, textes, équilibrage de survie et sauvegarde Android robuste) demeurent inchangés.
- Les 25 sons OGG, les 29 illustrations WebP et le favicon sont inchangés.
