# SOUPIR: The Bastion — v0.1.236 — Finition des interactions et des récits

## Base et périmètre

Source intégrale dérivée de v0.1.235 ; format de sauvegarde v3 conservé. Aucune nouvelle histoire ou mécanique de récompense, aucun roman, asset sonore ou visuel modifié.

## Corrections effectives

1. `GameModal` bloque maintenant pendant 275 ms les événements `click` / `Enter` / `Space` interceptés **au niveau document en capture**, lorsqu'une fenêtre se ferme ou est remplacée. Cela empêche le deuxième clic d'un double-clic d'activer le bouton apparu au même endroit sur l'écran suivant, ou le passage sous une fenêtre disparue. Une nouvelle décision intentionnelle redevient possible après cette courte fenêtre. Le verrou idempotent des récompenses introduit en v234 reste intact. La fenêtre de récupération conserve son verrou propre.
2. `Durable.dismissRecovery` mémorise dans `localStorage` le refus de la paire **copie de secours + état actuel** ; la même proposition n'est plus répétée après relancement. Une copie de secours différente ou un état courant modifié peut toujours donner lieu à une nouvelle proposition. Le choix « garder » enregistre ce refus avant de fermer la modale, puis tente d'actualiser la sauvegarde de secours sans changer les sauvegardes de jeu.
3. Le fait public de dénonciation du bouc émissaire utilise maintenant la vraie clé traduite `scapegoat.casting.accuser` avec un nom connu, au lieu de laisser apparaître `[scapegoat.casting.denunciation]` ou `{name}` dans le carnet. Le mobile privé n'est toujours pas révélé.
4. `NPCDailyVariety.freePartners` vérifie aussi les identifiants `partnerId` déjà établis : un personnage lié par un mariage ou un partenariat distinct ne passe pas silencieusement une rencontre intime avec une autre personne. Les protections contre les dettes, la peur, l'emprise et la servitude restent en place. L'adultère nécessitera ultérieurement une histoire explicite avec ses conséquences.
5. En français, `setup.t` applique l'élision de `de {nom}` / `que {nom}` aux noms commençant par voyelle (ou h), avant de substituer les variables, sans retoucher les valeurs issues des sauvegardes. Les conversations et les rumeurs d'autonomie propagent les sexes réels sous `genders`, et plusieurs accords récurrents ont été corrigés via les marqueurs `[[actor|m|f]]` / `[[speaker|m|f]]` : `venue`, `restée`, `dressée`, `interposée`, `aidée`, `pressée`, `elle n'a rien exigé`.
6. La comparaison canonique reste respectée : le Bourdon n'est plus décrit comme s'arrêtant par simple métaphore ; il continue de couvrir les paroles lors d'un défi. Une menace pour dette n'est plus attribuée à un « contremaître » imaginaire.

## Contrôles

- 8 tests v236 ajoutés ; chacun passe.
- Suite historique de 1 026 tests : trois groupes complets passés (257, 256, 256), et le quatrième de 257 tests vérifié en trois blocs (125 puis 65 puis 67) sans échecs. Le seul échec transitoire du groupe 256 (contrôle du Bourdon après réécriture) a été corrigé et le groupe a entièrement repassé. **Pas de passe unique complète et ininterrompue.** Après des retouches supplémentaires de grammaire, les tests concernés ont été relancés.
- Compilation Tweego complète : 353 modules, validation du manifeste / JavaScript et assets réussie.
- Vrai Chromium, mais fonctions du contrôleur modal isolées dans un DOM : double-clic A→B ne valide pas B, pas de clic traversant une fenêtre fermée, clic B après 330 ms valide B. Test automatisé par Playwright.
- Le smoke test du *jeu complet* ne passe pas à l'étape de chargement, le navigateur de l'environnement bloque `127.0.0.1` ainsi que `file://`. Donc aucune prétention de tests F5 complets, combat complet ou Android pour cette version.
- Les accords du corpus entier ne sont pas tous refaits ; cette version traite les récurrences identifiées et installe une gestion de noms réutilisable. La grande passe littéraire et causale reste en v237.

## Suite

V0.1.237 : lectures croisées de biographies et parole des protagonistes, causalité de troisième temps, réactions différées aux sanctions et aux aides, diversification des voix et correction des accords restants. Aucun développement de la Liste avant validation.
