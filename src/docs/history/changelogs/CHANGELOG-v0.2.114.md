# SOUPIR: The Bastion — v0.2.114 — compter les services, observer la survie et les promotions

Date : 11 novembre 2026. Base complète : v0.2.113.

## Moteur de jeu

- `Workshops.workShift` : un service entièrement achevé renvoie `true` même si la résolution professionnelle est un échec ; interruption, répétition et service impossible restent des refus.
- Même contrat rétabli pour `MyceliumWorks.workShift` (presses, coupe), `CentralSquare.workMarketShift` et `CentralSquare.workCourierRoute`. Les pénalités de paie, les accidents, la réputation et les relations ne changent pas.
- Six nouveaux tests vérifient dynamiquement les échecs professionnels avec un service achevé, le compteur de services/routes et le refus du second service le même jour.
- Aucun ajustement de salaire, d'économie ou de difficulté n'est appliqué sur la seule base d'une simulation isolée.

## Benchmark V5 (protocole historique préservé)

- `tests/benchmark-standard-v5/` : 26 parcours, 2 personnalités actives seulement (**Habitué**, **Explorateur fidèle**), mondes A–E, checkpoints J10/J30/J60/J100.
- Les fichiers épinglés et les tests V1–V4 sont inchangés. `À l'écoute` subsiste uniquement dans ces archives.
- Un nouveau `career-bot-v5` corrige la lecture erronée de `pendingPromotion` du bot historique. L'offre réelle n'est acceptée que par l'API officielle du district ; aucune promotion n'est fabriquée.
- Observations ajoutées : jetons, embauche, grade, services, réputation, confiance, promotions acceptées, suivi des ventes d'art et accès à l'atelier.
- Le benchmark V5 est **synthétique** : il n'est pas un test de survie. Ne pas interpréter son solde comme un résultat net après vie quotidienne.

## Audit économique exploratoire

- `tests/career-balance-audit.mjs` : réparation de son en-tête exécutable et de deux imports manquants depuis `career-shift-safety.mjs` ; checkpoints J1/J10/J30/J60/J100 et informations de rationnement, dette, promotion en attente.
- Onze carrières salariées testées séparément, en difficulté moyenne, sur une graine chacune. Les scénarios comprennent dépenses alimentaires et hydriques, logement préparé, sommeil, travail et formation ; la population autonome et le retour des expéditions sont neutralisés. Ce protocole n'évalue ni les 26 voies ni la viabilité complète d'un nouveau venu.
- Détails dans le rapport d'audit livré séparément, avec les sorties JSON reproductibles.

## Régressions et limites

- 556 modules JS validés, 6 nouveaux tests contractuels réussis, V1–V5 SHA vérifiés, compilation Tweego 2.1.1 complète réussie.
- Lors de la suite de 2 639 tests répartie en quatre sous-groupes : 2 638 réussites, une défaillance de contrôle de version provoquée par un bundle JS *généré* laissé dans le dossier source. Ce fichier produit a été retiré ; le test de version a ensuite réussi isolément. La suite exhaustive n'a pas été intégralement réexécutée depuis ce nettoyage.
- Chromium installé mais l'accès aux origines de test est bloqué dans cet environnement ; aucune certification F5/Android n'est revendiquée.
- Les métiers indépendants, la pègre, le Conseil et les expéditions actives restent à soumettre à des essais de survie complets.

- Diagnostic de compétences du **forgeron** : V5 affiche maintenant `fireHandling` (2 points déjà reçus de l’ancien métier dans V4). Aucune réallocation des compétences initiales : la dégradation de réputation observée reste une question ouverte.
