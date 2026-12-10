# SOUPIR v0.2.006 — validation externe obligatoire des sauvegardes

Cette campagne est **non validée** sur un vrai Android WebView/APK et sur le vrai HTTP/F5 dans l'environnement d'intégration. Le Chromium géré du banc bloque toute navigation HTTP/HTTPS (`ERR_BLOCKED_BY_ADMINISTRATOR`) avant de charger le jeu. Les tests `browser-fresh-process-storage-006.mjs` utilisent `Page.setDocumentContent` avec Web Storage simulé : ils prouvent la compatibilité d'encodage et de restauration à travers **des processus JavaScript indépendants**, mais pas la durabilité native du stockage ni un vrai F5.

## Vrai F5 sur Windows/Linux/macOS hors navigateur restreint

1. Distribuer une copie du HTML compilé et des 57 assets localement, puis servir son dossier avec un serveur HTTP (`python -m http.server 8787`, par exemple).
2. Ouvrir l'URL `http://127.0.0.1:8787/SoupirTheBastion.html` avec Chrome ou Edge, même origine et même profil pendant tous les essais.
3. Confirmer la majorité, terminer la création du personnage, se déplacer, accomplir une action d'inventaire et noter son état. Faire F5 immédiatement. Vérifier lieu, jour/heure, inventaire et faits personnels.
4. Sauvegarder manuellement les emplacements 1–8, écraser le premier, faire F5, fermer puis redémarrer le navigateur. Charger un emplacement récent ET un ancien encodé avec v0.2.004. Vérifier que le chargement est déterministe et que l'ancien format est relu.
5. Tester la suppression d'un seul emplacement puis « Tout supprimer », refaire F5, et confirmer qu'aucune suppression ne réapparaît ; ne pas sacrifier de sauvegarde importante pour ce test.
6. Exporter au format de fichier SugarCube puis importer. Tester également l'auto-save, la restauration IDB proposée seulement si elle est plus récente, et l'absence de restaurations automatiques silencieuses.
7. Refaire les contrôles avec une sauvegarde de 180 jours et huit emplacements, en chronométrant cinq déplacements et la première sauvegarde.

## Vrai Android / APK

1. Faire les essais sur un appareil physique ou émulateur Android avec **l'APK du projet réellement construit** ; aucun APK ni SDK Android n'est livré avec le ZIP `src`.
2. Mettre à jour l'APK existant sans le désinstaller, en préservant son package et son origine WebView. Ne pas basculer entre `file:///android_asset/` et `https://appassets.androidplatform.net/` sans migration explicite.
3. Rejouer toutes les manipulations F5 ci-dessus par fermeture complète et redémarrage de l'application. Faire une fois « Forcer l'arrêt » juste après une autosauvegarde, et une fois après un enregistrement manuel, puis vérifier les données.
4. Essayer successivement une WebView récente et une WebView plus ancienne compatible avec le projet. Vérifier que les gros mondes/8 emplacements ne produisent ni `QuotaExceededError`, ni gel, ni perte de partie. Vérifier le cas où la place de stockage manque : l'application ne doit jamais annoncer une sauvegarde réussie si l'écriture échoue.
5. Exécuter aussi `src/docs/history/qa-audits/ANDROID-SAUVEGARDES-QA-v220.md` pour les cas de suppression, backups IDB et mise à jour sans perte.

**Ne pas déclarer le vrai F5/Android « validé » avant les résultats de ces manipulations.**
