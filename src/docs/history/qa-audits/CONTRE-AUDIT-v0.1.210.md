# SOUPIR: The Bastion — Contre-audit / correctifs v0.1.210

Base : `SOUPIR_The_Bastion_src_v0.1.209.zip` ; audit « Contre-audit — SOUPIR: The Bastion v0.1.209 », daté du 22 octobre 2026. Version livrée : **0.1.210**. `SAVE_FORMAT.version` reste **3**.

## Périmètre corrigé

### N1 — réglages et déclaration de majorité effacés

**Cause.** `SAVE_FORMAT_RETIRED_IDS` comportait le slug actuel `soupir-the-bastion`. Le nettoyage protégeait uniquement les clés physiques `.state` et `.saves`, mais effaçait à tort `soupir-the-bastion.settings` et `soupir-the-bastion.adult-consent.v1`.

**Correction.** Ne plus retirer le slug actuel. Retirer uniquement les anciens identifiants **explicitement versionnés** (`save-v2`, `v0-0`, `v0-1`). Le contenu des slots incompatibles reste vérifié par `Save.slots` / `Save.autosave` indépendamment des clés physiques.

**Régressions.** Conservation de la langue, des réglages, du consentement adulte, des slots manuels et de la session ; purge des anciennes clés versionnées. Trois checkpoints supplémentaires dans `tests/browser-save-reload.mjs` doivent être exécutés sur une origine HTTP réelle sous Windows : après nettoyage, F5 et redémarrage complet du navigateur. Les préférences déjà perdues avant cette version ne peuvent pas être récupérées par le correctif.

### N2 — pénalités rejouées au chargement

**Cause.** Les passages de quarantaine modifiaient directement le monde via `<<set>>` (attitude du garde, stress, connaissances, drapeaux) pendant le rendu ; le rechargement de la page réexécutait ces macros.

**Correction.** Déplacer ces six mutations dans `setup.Admission.applyQuarantineChoice()`, déclenchée par le **clic utilisateur** via un écouteur en phase capture de `<<i18nlink>>`, avant `Engine.play`. Les passages ne produisent plus ces mutations lors du rendu. Une **nouvelle action volontaire** conserve ses conséquences ; `Engine.show()`, `Save.slots.load()` ou F5 sans clic ne les répètent pas.

**Vérifié.** Régression Node et interaction dans SugarCube 2.30 sous Chromium isolé : premier clic `-1 garde/+2 stress`, réaffichage/chargement sans nouveau malus, deuxième clic volontaire `-2/+4` cumulé.

### N3 — coût d'ouverture de modale et événement perdus après F5

**Cause.** La consommation du temps, les tirages et la création d'un événement intervenaient parfois **avant** le premier clic dans la fenêtre ; l'état courant n'était enregistré qu'au clic/à la fermeture.

**Correction.** Option explicite `persistOnOpen` sur les modales qui engagent déjà la partie : événements contextuels verrouillés, recherche de logement (45 min), ouverture initiale d'une conversation. Un commit sans réexécuter les macros est programmé après la fin du rendu. Pas de commit supplémentaire à l'ouverture d'une fenêtre purement informative, ni sur chaque réaffichage d'une conversation.

**Reprise.** Quand une sauvegarde restaure un `activeEvent`, son modal est recréé depuis l'instance enregistrée **sans nouveau tirage et sans nouvel appel à `markOpened()`**. Un événement encore seulement `pendingEvent` peut être ouvert normalement.

**Limite.** Le comportement à F5 d'un événement spécifique et d'une recherche de logement doit encore être contrôlé sur un navigateur à stockage HTTP réel : le Chromium isolé et les tests Node ne prouvent pas à eux seuls la persistance après un redémarrage du navigateur.

## Validation de livraison

- Validation architecture/syntaxe/manifeste : **PASS**.
- Suite déterministe : **737 / 737 réussis** (quatre groupes, les groupes longs découpés en tranches sans omission ; six nouveaux cas N1/N2/N3).
- Tweego 2.1.1 / SugarCube 2.30.0 : compilation complète **PASS**.
- Smoke réel SugarCube en Chromium isolé : **PASS**, navigation, sauvegardes internes, prologue N2, scénario social/conseil, mobile 390 px.
- **Test HTTP/F5 Windows pour cette version : À RÉEXÉCUTER** (`src/tests/test-f5-windows.bat` après compilation). Le test v0.1.209 était vert pour la session et les slots, mais ne valide pas automatiquement les corrections supplémentaires de v0.1.210.
- Simulations longues 30 jours : non relancées au cours de cette livraison ; modifications limitées aux entrées de passage et modales ciblées.
- Aucun changement des 25 sons, des 29 illustrations ni du favicon.

## Problèmes non traités dans cette livraison

- **N7 :** fermeture silencieuse d'une conversation ou F5 avant la facturation du temps ; nécessite une reprise de session et un garde-fou sur la navigation.
- **N4 :** certains clics enregistrent encore trop souvent l'état, surtout sur les modales non ciblées.
- **A3 et N13 :** contrôles d'âge résiduels et contournement possible de l'intro 18+ depuis une sauvegarde modifiée ; traitement prioritaire suivant.
- **N5/N11, N6 :** expulsion pendant le sommeil et rôles essentiels des PNJ morts.
- Autres sujets du contre-audit (P8, E6/E7/E9, S7-S10, localisation, WebView/Android) toujours à traiter.

## Remarques de compatibilité

`SAVE_FORMAT.version = 3`, aucune rupture intentionnelle de compatibilité avec les sauvegardes v3 de v0.1.209. La déclaration adulte mémorisée via localStorage est une auto-déclaration et non une vérification d'identité. Ne pas effacer les cookies, le stockage de site ou désinstaller l'APK avant d'avoir exporté les sauvegardes.
