# Contrôle Android — robustesse sauvegardes v0.1.218

**Statut initial : NON EXÉCUTÉ SUR APK.** Ne pas déclarer une WebView validée à partir des tests Node ou Chromium isolé.

## Préparation

1. Utiliser un téléphone ou émulateur Android avec l'APK réel. **Mettre à jour sans désinstaller**, même identifiant d'application, signature compatible et origine WebView identique. Avant la recette, exporter une vraie partie si le bouton « Enregistrer sur le disque » fonctionne.
2. Noter : version APK, version Android/WebView, origine (`file:///android_asset/` ou `https://appassets.androidplatform.net/`), espace disponible, statut du stockage local. **Ne pas tester avec une partie irremplaçable.**
3. Vérifier physiquement les boutons d'export/import. Si l'export `blob:` ou l'import de fichiers ne fonctionne pas, implémenter `DownloadListener` et `WebChromeClient.onShowFileChooser` dans le wrapper et conserver un backup externe avant la migration.

## Cas à exécuter et noter PASS/FAIL

- **T1 — F5/reprise** : créer une nouvelle partie et consommer une ration, vérifier l'heure et l'inventaire, suspendre et rouvrir sans tuer le processus. Pas d'annulation ni de double effet.
- **T2 — V3 historique** : charger un slot créé en v0.1.217 ou plus ancien en v3. Vérifier la langue, les relations de deux PNJ, l'inventaire, le jour, les rumeurs et les arcs actifs. Enregistrer à nouveau et vérifier `bastionSchemaRevision = 2` dans l'objet exporté si un outil de lecture est disponible.
- **T3 — Autosave sélective** : après confirmation 18+ et personnage créé, vérifier qu'un changement de quartier / passage au jour suivant crée une autosauvegarde. Réafficher dix fois le même quartier : pas de dix nouvelles sauvegardes ni d'avance fictive du temps.
- **T4 — Arrêt forcé après un slot** : sauvegarder en slot manuel, attendre 12 s, forcer l'arrêt depuis Android et rouvrir. Charger le slot ; vérifier les variables notées. Refaire à 6 s, 3 s et juste après l'écriture, sur des parties de test. Certaines WebViews peuvent perdre une sauvegarde trop récente, même avec IndexedDB.
- **T5 — Récupération secours** *(environnement de test avec outils WebView/ADB)* : après une sauvegarde et confirmation de sa copie IndexedDB, simuler la disparition **de la seule clé** `soupir-the-bastion.saves` dans localStorage, sans supprimer IndexedDB. Relancer : la récupération doit proposer une confirmation. Refuser : pas de restauration. Relancer, accepter : restauration puis reload et slot visible.
- **T6 — Pas d'écrasement** : si `soupir-the-bastion.saves` contient déjà un slot valide plus récent, la récupération de secours ne doit ni s'exécuter ni le remplacer.
- **T7 — Changement d'origine** : ne pas changer `file://` vers `appassets.androidplatform.net` lors de la mise à jour réelle sans procédure préalable **d'export et de réimport**. Les deux stockages sont liés à l'origine.
- **T8 — Export/import Android** : exporter un `.save`, vérifier le fichier dans Téléchargements, le réimporter dans une installation vierge de test. Tester les permissions et sélecteur système.

## Rapporter

Pour chaque T1–T8 : PASS/FAIL/NON TESTÉ, modèle Android, délai avant l'arrêt, version système/WebView et extrait pertinent du journal. Le succès du stockage native Chrome Windows ne prouve **pas** le comportement de l'APK Android. Le nouveau système reste un secours supplémentaire et non une garantie absolue contre SIGKILL, changement d'origine, suppression des données ou désinstallation.
