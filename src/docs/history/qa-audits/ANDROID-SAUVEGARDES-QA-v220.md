# Recette Android/WebView — sauvegardes v0.1.220

Ne **pas** désinstaller l'application entre les essais. Mettre à jour l'APK à identifiant et origine WebView constants. Tester une copie de la partie, sans risquer une sauvegarde réelle importante.

1. Installer la v0.1.220 sur la v0.1.219, confirmer le 18+, créer et écraser le même slot plusieurs fois à quelques secondes d'intervalle.
2. Couper brutalement l'application **immédiatement après un écrasement** de slot ; répéter avec 1 s et 6 s de délai. Ouvrir de nouveau. Si le stockage principal a conservé une version ancienne et IDB une nouvelle, la modale de récupération doit proposer la plus récente ; vérifier les résultats après validation et après refus.
3. Enregistrer deux slots, supprimer **un seul slot** par le menu SugarCube, fermer brutalement puis rouvrir. Le slot supprimé ne doit pas réapparaître ; l'autre doit rester lisible.
4. Utiliser le vrai bouton **« Tout supprimer »**. Fermer l'application, la relancer, y compris avant que la sauvegarde IDB différée ait terminé. Aucune copie précédemment supprimée ne doit être proposée à la restauration.
5. Vérifier que la boîte de dialogue de récupération est une modale du jeu et fonctionne sans prise en charge Android de `onJsConfirm`.
6. Vérifier les fichiers « Enregistrer sur le disque » / « Charger depuis le disque ». Si la WebView n'intercepte pas les téléchargements `blob:` et le sélecteur de fichiers, corriger le wrapper Android (non présent dans ce `src`).
7. Redémarrer et recharger après une mise à jour APK **sans désinstallation**. Ne pas changer entre `file:///android_asset/` et `https://appassets.androidplatform.net/` sans migration explicite du stockage.
8. Relancer `tests/test-f5-windows.bat` sur Windows Chrome/Edge pour vérifier F5 (inventaire ouvert, sauvegarde manuelle, IDB et suppression des slots) sur une véritable origine HTTP persistante.

Limites : IDB `durability:'strict'` n'offre pas une garantie universelle contre SIGKILL ou coupure d'alimentation. Sauvegarder/exporter périodiquement les campagnes importantes. Les anciens enregistrements v3 restent compatibles, mais les sauvegardes d'avant le format v3 ne sont pas migrées.
