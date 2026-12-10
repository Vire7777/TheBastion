# SOUPIR: The Bastion 0.1.207 - controle de persistance

## Resultat et limite

Le test de rechargement HTTP reel demeure **NON VALIDE dans cet environnement** : Chromium applique une politique d'entreprise qui refuse l'acces a `127.0.0.1` (`Your organization doesn't allow you to view this site`). L'acces direct `file://` est egalement refuse. Les essais normaux SugarCube 2.30 sous Chromium isole confirment la logique interne des hooks, mais **ne prouvent pas une restauration apres F5** avec un navigateur reel sur origine durable.

Aucune modification de logique de sauvegarde ni de format (`SAVE_FORMAT.version` reste 3) n'a ete necessaire sur la base de ces constats. Aucun test d'APK Android n'a ete realise, faute d'APK fourni pour cette validation ou d'emulateur/appareil connecte.

## Nouveau controle sur navigateur non restreint

Le test `src/tests/browser-save-reload.mjs` verifie :

1. Chargement HTTP reel et vrai Web Storage (pas de simulation)
2. Clic d'inventaire reel : ration consommee, etat de session present
3. Rechargement complet : inventaire, heure, jour et quartier conserves
4. `Save.slots.save` pendant une modale et `Save.slots.load` apres F5
5. Fermeture modale, nouvelle relation d'un PNJ, profil d'apparence calcule et etat RNG apres un second F5
6. **Fermeture du processus Chrome puis nouveau lancement avec le meme profil** : le slot manuel doit rester accessible et rechargeable depuis `localStorage` ; le contenu non sauvegarde de `sessionStorage` n'est pas presuppose durable apres arret complet

Un fichier JSON de controle est disponible avec `--report chemin.json` ; il ne contient pas de nom ou d'information personnelle de la partie. Le fichier de profil Chrome temporaire est supprime **apres** l'arret du processus, sans masquer la cause originale d'un echec.

## Execution pour Windows

Installer Node.js 22 ou ulterieur. Reconstruire d'abord le HTML du jeu v0.1.207 depuis `src` avec le build Tweego deja utilise. Ensuite lancer `src/tests/test-f5-windows.bat`. Le lanceur trouve Chrome/Edge, cree un profil isole, et ecrit `src/tests/dernier-test-f5.json`. Une erreur ne signifie pas automatiquement une perte de sauvegarde : consulter le resultat, qui distingue l'indisponibilite du navigateur des assertions de jeu.

## Android

Protocole de verification : `src/tests/ANDROID-SAUVEGARDES-QA-v207.md`. L'installation WebView, l'identifiant d'application et la signature de mise a jour determinent si les sauvegardes peuvent survivre a une mise a jour. Une desinstallation peut supprimer ces donnees. Sans APK et appareil, ne pas transformer ce controle en assertion automatique.

## Conditions de sortie

Le **release gate HTTP/F5** reste optionnel par defaut et obligatoire si `RELEASE_REQUIRE_F5=1`. S'il est obligatoire et que la politique Chrome bloque l'origine, le gate doit echouer. Aucun succes du smoke isole ne peut remplacer un resultat valide du test persistant.

## Verification complete du 22 octobre 2026

- 724 tests Node : **724 reussis, 0 echec** (4 groupes de 181).
- Architecture source et manifeste : **valides**.
- Build Tweego 2.1.1 / SugarCube 2.30 : **reussi**.
- Smoke de navigation et modales avec moteur reel Chromium isole, affichage 390 px : **reussi**.
- 5 simulations de survie sur 30 jours : **reussies**.
- Test F5 HTTP reel (`tests/browser-save-reload.mjs`) : **bloque par la politique de Chromium AVANT l'ouverture du jeu**. `result=failed`, `blockedByBrowserPolicy=true` dans le rapport JSON. Aucune assertion de persistance n'a pu etre atteinte sur cette machine.
- Test APK sur appareil Android : **non execute**, faute d'APK et d'appareil connecte.

Important : un `result=failed` sous ce blocage HTTP **ne constitue pas une preuve que les sauvegardes du jeu echouent**. Les resultats Chromium isoles ne prouvent pas non plus qu'elles survivent a un F5. Le statut F5/Android reste **non valide**.
