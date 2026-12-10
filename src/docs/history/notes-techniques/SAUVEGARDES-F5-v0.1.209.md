# SOUPIR: The Bastion - v0.1.209 - sauvegardes manuelles apres F5

## Source du diagnostic

Rapport Windows Chrome en origine HTTP persistante du 22 octobre 2026,
`dernier-test-f5(1).json`, jeu v0.1.208 :

- `http-boot`, `session-state-key`, `inventory-click`, `f5-inventory` : OK.
- `manual-save` : OK lors de la creation en fenetre modale.
- Etape suivante : `saved slot disappeared after F5` : ECHEC.

Le test utilisateur **prouve** que la sauvegarde automatique de session
`sessionStorage["soupir-the-bastion.state"]` restaure l'inventaire et l'heure
apres F5. Il **ne prouve pas** qu'une sauvegarde manuelle subsiste apres le
rechargement.

## Cause identifiee dans SugarCube 2.30 et le jeu

Le moteur SugarCube 2.30 initialise son magasin persistant avec
`storage = SimpleStore.create(Story.domId, true)` puis ecrit les slots via
`storage.set("saves", ...)`. La cle physique reelle est donc :

`localStorage["soupir-the-bastion.saves"]`

`Config.saves.id = "soupir-the-bastion-save-v3"` ne change **pas** cette cle :
il designe le champ `id` interne de chaque sauvegarde.

Dans v0.1.208, `setup.SaveSystem.removeRetiredStorageKeys()` prenait encore
`soupir-the-bastion.saves` pour une ancienne cle, et l'effacait a la premiere
entree de passage suivant un reload. C'est la cause expliquee par le code
pour la disparition du slot, et non un probleme de session F5.

## Correctif

- Conserver explicitement les DEUX cles physiques du moteur :
  - `soupir-the-bastion.state` (sessionStorage : partie en cours)
  - `soupir-the-bastion.saves` (localStorage : slots manuels)
- Conserver le nettoyage des anciens espaces (`save-v2`, `v0-0`, `v0-1`).
- Supprimer individuellement les vieux slots dont `slot.id` est different
  de `soupir-the-bastion-save-v3`, a l'interieur de la cle physique partagee,
  avec les API `Save.slots` / `Save.autosave` de SugarCube.
- Conserver strictement le format v3 et `Config.saves.onLoad/onSave`.
- Dans le test Windows, verifier la longueur de la vraie cle localStorage et
  l'identifiant du slot avant F5; signaler les cles restantes si le slot
  disparait, puis controler le chargement et le redemarrage complet.

## Verification et limite

Nouveaux tests : `tests/suites/audit-save-persistence-209.test.mjs`, avec
l'identite de la cle, la preservation du magasin et la purge selective des
slots obsoletes. Les tests existants de v208 ont ete corriges : ils
supposaient a tort que `.saves` etait toujours une ancienne cle.

Le test navigateur HTTP **doit encore etre reexecute** sur le PC Windows de
l'utilisateur avec le nouveau `src/tests/test-f5-windows.bat` apres la
recompilation du jeu 0.1.209. En particulier, ne pas appeler la partie
"rechargement manuel" ou "redemarrage a froid" validee tant qu'un rapport
Chrome reel ne contient pas `f5-slot-load` et `cold-restart-slot` passes.

## Resultats verifies pour la livraison v0.1.209

- Architecture/syntaxe/manifeste : controles OK.
- 731/731 tests JavaScript reussis, en huit groupes (92 + 92 + 92 + 91 + 91 + 91 + 91 + 91).
- Compilation Tweego 2.1.1, SugarCube 2.30.0+9082 : OK.
- Chromium isole, interactions SugarCube et mobile 390 px : OK.
- Simulation de cinq profils pendant trente jours : NON VALIDEE dans cette
  execution. La tentative parallele a ete interrompue par limite de temps ;
  aucun des cinq profils n'a rendu un rapport final. Le changement ne modifie
  pas les regles de survie.
- Vrai F5 HTTP Windows 0.1.209 + redemarrage a froid : NON VALIDE pour cette
  version. La version 0.1.208 a prouve la restauration de la session courante,
  mais a revele la disparition des sauvegardes manuelles. Relancer le BAT sur
  la version compilee 0.1.209.

Tous les contenus du jeu et toutes les ressources restent inchanges hors du
correctif de nettoyage, du test et de la documentation.
