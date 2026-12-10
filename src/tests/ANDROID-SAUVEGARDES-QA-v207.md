# SOUPIR: The Bastion - verification des sauvegardes sur un vrai Android (v0.1.207)

**Statut : NON EXECUTE dans l'environnement de developpement.** Ce dossier ne contient ni APK Android compilable en l'etat ni appareil/emulateur connecte. Ne pas confondre les controles Chromium isoles (sans stockage persistant) avec ces tests Android.

## Prealables

- Installer ou mettre a jour l'APK sur le meme appareil. Pour tester une migration, **mettre a jour sans desinstaller** l'ancienne version, avec le meme identifiant d'application et une signature compatible. Ne pas effacer le stockage de l'application.
- Conserver une sauvegarde exportee avant le test. Utiliser des parties de test, jamais une partie irremplacable.
- Relever la version du jeu, celle d'Android et l'origine dans laquelle la WebView charge le jeu (`file:///android_asset/`, `https://...`, etc. si elle est connue). Le comportement du stockage peut varier selon cette configuration.
- Retenir que le retour d'arriere F5/rechargement ne doit pas etre confondu avec un **arret force de l'application**, qui peut faire perdre `sessionStorage`. Seule une sauvegarde manuelle dans le stockage durable est attendue apres un arret force.

## Essais (enregistrer PASS / FAIL, avec photos si possible)

1. **Nouvelle partie, stockage de session.** Commencer une partie, noter le jour, l'heure, le nombre de rations, les jetons et le quartier. Consommer une ration par le bouton de l'inventaire, sans changer de quartier. Quitter la fenetre modale. Suspendre puis reprendre l'application. Verifier que la ration consommee et l'horloge restent exactes.
2. **Fermer/reouvrir une modale.** Faire un choix qui modifie reellement l'etat (achat, interaction, usage d'objet), fermer la modale avec la croix, puis changer de quartier et revenir. Verifier que l'action n'a ete ni annulee ni appliquee deux fois.
3. **Sauvegarde manuelle pendant la modale.** Faire un changement dans une modale; avant de la fermer, utiliser la sauvegarde manuelle si l'interface le permet. Quitter la modale, verifier le slot et recharger ce slot. L'etat doit inclure le changement realise AVANT la sauvegarde.
4. **Arret force / redemarrage a froid.** Faire une sauvegarde manuelle, noter le slot et l'heure. Fermer de force l'application depuis les parametres Android (ou la retirer du systeme puis tuer son processus). Relancer l'APK, choisir le slot, le charger : retrouver personnage, relations connues, inventaire, heure et quartier. Un etat non sauvegarde manuellement peut etre perdu apres l'arret force : ce n'est pas en soi un echec du test de slot.
5. **Ancienne sauvegarde v3.** Avant la mise a jour, sauvegarder dans la version precedente; installer la nouvelle sans effacer les donnees puis charger le slot. Verifier les 130 habitants, les liens sociaux et les preferences d'apparence visibles, surtout pour les profils personnalises.
6. **Autres circonstances.** Repeter le chargement apres bascule d'application, mise en veille de l'ecran, changement d'orientation si prise en charge, puis apres une mise a jour APK reguliere.

## Resultat

Ne declarer `F5/Android = VALIDE` que si les essais correspondants ont ete **effectivement executes** dans une application et un navigateur reels. Reporter pour chaque echec : etape, version, modele Android, etat attendu et obtenu. Ne pas confondre `Ne se reproduit pas dans les tests Node` avec `valide sur appareil`.

Pour le navigateur PC, l'outil automatise reel utilise `tests/browser-save-reload.mjs` (ou `tests/test-f5-windows.bat`), un serveur HTTP sur `127.0.0.1`, `Page.reload`, les vrais `localStorage/sessionStorage` de Chrome et un profil temporaire. Il controle en outre le redemarrage complet du processus Chrome : seuls les slots manuels sont supposes durer apres cette fermeture.
