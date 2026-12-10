# SOUPIR: The Bastion — v0.1.242 — Rumeurs, paroles au depart, plaintes

**Base : v0.1.241.** Version declaree uniquement dans `src/version.json` : **0.1.242**. Format de sauvegardes **v3** conserve avec sections d'etat additives. Archive livre uniquement la source `src/` complete, pas le build genere.

## Corrections / nouveautes

1. **Rumeur vers dialogue cible.** Un participant adulte d'une affaire sociale connue par rumeur peut se voir proposer une question nommant l'autre protagoniste. `50-npc/57a-rumour-followups-242.js` interroge les faits existants via `EventLedger`, `Rumours`, `NPCAutonomy` et `NPCContinuity` : aucune histoire supplementaire, aucune verite secrete fabriquee. Un PNJ peut parler ou se derober. Les affaires de pression prises en charge par `NarrativeOpportunities` ne sont pas dupliquees dans le nouveau fournisseur.
2. **Parole de premiere main, et uniquement apres affichage.** Les dialogues de rumeurs sont d'abord en mode apercu ; `observeDisplayed` ne transmet au joueur le temoignage effectivement prononce qu'apres son insertion dans le DOM. Une rumeur ne devient pas une preuve et une assertion d'un PNJ n'est pas une confirmation objective. Suivi des tentatives pour eviter de solliciter sans fin le meme temoin.
3. **Confidence en quittant le PNJ.** `ConversationProviders.beforeLeave` permet a un personnage concerne par une histoire reelle de retenir parfois le joueur avant de partir. Le tirage est deterministe et tient compte de l'urgence, de la relation et de la nature de l'affaire. Le resultat peut evoquer un fait deja survenu, jamais un evenement invente. La fenetre interceptée se ferme normalement au depart suivant ; anti-repetition par jour et par PNJ.
4. **Conseil : plainte appuyee par une victime.** La declaration effectivement entendue d'une victime peut corroborer le dossier et le rendre instruisable ; elle ne garantit ni justice ni condamnation. `NarrativeOpportunities` conserve la distinction entre rumeur, temoignage et preuve. Les informations sont enregistrees apres le rendu quand la demande est issue du dialogue.
5. **Double-clic et synchronisation des sauvegardes.** `GameModal` rearme la protection de transition apres `SaveSystem.commitActiveState`, donc apres la compression et non avant seulement. Les boutons de conversation sont neutralises des le premier clic. Les boutons des scenes d'expedition verifient l'etape affichee avant d'executer un choix et sont aussi neutralises au premier clic. Le comportement sur vrais doubles clics chronometres en HTTP reste a auditer sur un navigateur autorisant cette origine.
6. **Quatre langues et canon.** Nouvelles options traduites en FR/EN/ES/HU. Pas de modification des 5 % d'evenements contextuels, du moteur social autonome, des droits audio ou des sauvegardes v3.
7. **Document de conception actualise.** `EDITORIAL-AUDIT-ADDENDUM-v242.md` enregistre les decisions de l'auteur depuis v241, dont la revision du contrat relatif a la coercition sexuelle **entre adultes exclusivement** (sans ajouter cette mecanique en v242) et les nouvelles bornes d'audit. L'ancienne specification de Liste renvoie a cet addendum ; la Liste n'est pas codee.

## Tests executes et limites

- `node src/build/validate-javascript.mjs` : **REUSSI**, **359 modules** JavaScript, 57 ressources runtime, zero erreur de syntaxe/de manifeste.
- `node src/tests/run-tests.mjs` execute en **16 lots distincts et non chevauchants** (`TEST_SHARD_COUNT=16`, indices 0 a 15) : **1 085/1 085 tests reussis, 0 echec**, avant le dernier correctif ponctuel de garde d'etape d'expedition. Une premiere tentative monolithique avait depasse le delai d'execution et n'est pas declaree valide.
- **Sur le code definitif**, les 31 tests filtres « expedition », les 9 tests filtres « v242 discovery », et 5 des 16 lots de regression complets (**340 tests**, sans echec dans ces lots) sont passes. La tentative de refaire les 16 lots entiers apres le correctif a atteint la limite d'execution avant les 11 derniers lots. **Cette seconde passe complete n'est donc pas validee.** Le changement final concerne seulement le blocage du double-clic sur les boutons d'expedition et les documents de conception.
- Suite `tests/suites/discovery-242.test.mjs` : **9 tests nouveaux** sur la connaissance lors du rendu, les rumeurs, l'option de depart, les plaintes, les protections d'age et le maintien du moteur social.
- Compilation totale `node src/build/build-story.mjs --tweego ... --output ...` avec Tweego 2.1.1 : **REUSSIE**, HTML complet genere pour tests, 57 ressources.
- Chromium : test cible sur HTML compile **reussi** pour une question de rumeur reelle et son enregistrement apres rendu. Le parcours `browser-smoke-isolated.mjs` n'a **PAS abouti dans sa totalite** : scenario de cadeau avec clics automatises trop rapproches par rapport au verrou. La vraie sauvegarde/reprise sur une origine HTTP et la protection de double clic chronometre ne sont **pas validees dans cet environnement**, qui bloque les adresses locales.
- La mesure narrative sur quatre mondes (60 jours) et plusieurs parties de nouvel arrivant (45 jours) doit encore etre repetee et comparee a v241 par Claude. Nous ne pretendons pas que le seuil pour la Liste des Bruleurs est atteint.

## Hors perimetre / suite

- **v0.1.243** : `StoryObjects`, objets uniques et decouverte pendant le travail (peluche et argent caches), chance separee des 5 %.
- **v0.1.244** : consequences sociales publiques dans les evenements a 5 %, carnet des racketteurs et histoires entremêlées.
- **v0.1.245** : confidences de desespoir, pression adulte, reactions plus complexes selon la personnalite, sous reserve du contrat de protection des mineurs.
- Les bandes d'enfants persistantes et l'optimisation des sauvegardes lourdes restent des travaux ulterieurs. Les licences audio restreintes ne sont pas resolues ; pas de diffusion commerciale tant que les droits ne sont pas clarifies.
