# SOUPIR: The Bastion — stabilité / diffusion v0.1.218

Base : source intégral v0.1.217. Version produite : **0.1.218**. Le format SugarCube demeure **v3** (`soupir-the-bastion-save-v3`) ; aucune conversion risquée de v2 n'a été activée.

## E6 — mode strict JavaScript

- `build/javascript-tools.mjs` émet `"use strict";` au début du **bundle complet**, avant `setup.GAME_VERSION` et les 330 modules. Les directives inscrites au début de chaque fichier ne sont plus seulement des chaînes isolées en milieu de script.
- Validation `vm.Script` et test d'une fonction insérée au sein du bundle : `this === undefined` ; pas seulement une recherche textuelle.
- Les règles de collision, d'accès à l'état, de répartition des modules et de syntaxe restent imposées par le validateur.

## E12 — migration **explicite** des révisions de sauvegarde v3

- `setup.SAVE_FORMAT.schemaRevision = 2`, sans changement de l'identifiant SugarCube ni de `SAVE_FORMAT.version = 3`.
- Chaque nouvelle sauvegarde reçoit `bastionSchemaRevision: 2`.
- Une sauvegarde v3 historique sans ce champ est reconnue comme révision 1. Avant restauration, une migration **additive** ajoute l'archive de faits `eventLedger.archive` lorsqu'elle manque, sans effacer les témoins, les rumeurs, le journal ni les relations PNJ.
- La migration est appliquée à chaque moment de l'historique, est idempotente, refuse les révisions futures ou invalides et valide tous les moments avant de modifier le premier. Les autres anciennes structures v3 (profils PNJ dérivables, compteurs de maladie) restent adaptées par leurs modules existants.
- Les sauvegardes **antérieures à la v3** restent rejetées : leur schéma réel n'est pas documenté/testé ici. Les traiter comme des v3 pourrait corrompre ou supprimer les parties. Pour les rendre migrables, il faudra une sauvegarde témoin réelle et un convertisseur validé spécifiquement.

## Android / WebView — sauvegardes moins fragiles

Nouvelle couche facultative `javascript/10-core/00-durable-saves.js` :

1. **Autosauvegarde à points de contrôle** via `Config.saves.autosave` natif de SugarCube 2.30 : lors d'un changement de jour ou de quartier, après création du personnage et confirmation 18+. Pas à chaque clic ni lors d'un simple rafraîchissement du passage. La première scène admissible établit le point de référence.
2. **Seconde copie des slots** : après une écriture SugarCube achevée, capturer la **valeur complète du `localStorage['soupir-the-bastion.saves']`**, puis l'écrire dans IndexedDB au moyen d'une transaction `readwrite` avec `{durability:'strict'}` lorsque la WebView l'accepte. Sur une ancienne WebView, retomber sur une transaction `readwrite` standard ; ce repli **n'a pas les garanties strictes**.
3. **Pas de copie ancienne** : la tâche lit le stockage après `onSave` et revérifie la version la plus récente de la valeur juste avant la transaction. Les écritures sont sérialisées, et la copie redondante est évitée quand le contenu est identique.
4. **Récupération contrôlée** : si la clé locale des sauvegardes manque au démarrage mais qu'une sauvegarde IndexedDB valide existe, une boîte de dialogue localisée demande l'accord de l'utilisateur pour restaurer le conteneur puis recharger. **Jamais d'écrasement silencieux** d'un conteneur déjà présent. Longueur et somme de contrôle anti-troncature sont vérifiées ; ce n'est pas une signature cryptographique.
5. Si IndexedDB, `localStorage` ou les transactions strictes sont indisponibles, la sauvegarde SugarCube habituelle continue de fonctionner. Cette fonctionnalité n'enregistre pas les données de la partie dans des services en ligne.

**Limites importantes :** une interruption brutale avant le `transaction.oncomplete` peut toujours faire perdre la dernière écriture ; toutes les WebViews ne respectent pas la durabilité stricte. La sauvegarde IndexedDB vit dans **la même origine WebView** : modifier cette origine ou désinstaller l'APK peut rendre à la fois la copie principale et la copie de secours inaccessibles. Les boutons d'import/export de fichiers demandent parfois un `DownloadListener` / `onShowFileChooser` dans le wrapper Android (absent de la source du jeu), et ne sont pas validés ici.

## Validation et portée

- Tests ajoutés dans `tests/suites/audit-platform-218.test.mjs` : E6 strict réel, E12 migration v3/idempotence/refus de schémas inconnus, autosave ciblée, post-écriture, transaction IndexedDB stricte et repli, contrôle d'intégrité, pas d'écrasement, dégradation lorsque stockage indisponible.
- La suite globale, la compilation Tweego et le smoke Chromium sont consignés lors de la livraison finale ; **un test sur APK physique n'a pas été effectué** dans cet environnement.
- Le véritable test F5 sous HTTP persistant sur Windows doit être reconduit après cette mise à jour ; le dernier rapport utilisateur ayant confirmé la persistance globale concernait la v0.1.209.
- Pas de modification du gameplay, de l'économie, des PNJ, des images ou des sons. Les sauvegardes v3 historiques sont conservées.

Procédure de recette Android : `docs/history/qa-audits/ANDROID-SAUVEGARDES-QA-v218.md`.

## Bilan d'exécution de cette livraison

- **801/801 tests JavaScript réussis** répartis en 16 groupes (états de sortie de chaque groupe : 0), dont 9 nouveaux tests E6/E12/WebView.
- Validateur d'architecture : **330 modules**, 0 collision ni erreur de syntaxe et 0 accès direct à l'état interdit.
- Compilation complète : Tweego 2.1.1, SugarCube 2.30.0+9082, réussite.
- Chromium isolé : **deux parcours complets réussis**, incluant inventaire, sauvegarde/rechargement interne SugarCube, scènes PNJ et interface mobile 390 px. Le premier parcours avait rencontré un échec intermittent d'un ancien contrôle de don à un PNJ ; deux nouveaux parcours complets passent. Ce test reste à stabiliser si l'intermittence revient.
- Simulations 30 jours : **5/5** terminées sans erreur technique (nouvel arrivant Facile/Moyen/Difficile et établi Moyen/Difficile). Aucun changement d'équilibrage dans cette version.
- Le script Windows `tests/browser-save-reload.mjs` vérifie maintenant aussi `bastionSchemaRevision=2` sur un vrai slot et, si disponible, la correspondance des octets du backup IndexedDB avec `localStorage` après un enregistrement manuel. Ce nouveau contrôle HTTP persistant n'a **pas** pu être exécuté ici.
- Archive source livrée à part, avec comparaison des 55 ressources binaires et CRC+égalité octet-par-octet de chaque fichier ZIP.
