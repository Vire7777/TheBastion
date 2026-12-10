# SOUPIR: The Bastion — BENCHMARK STANDARD V1

**Identifiant immuable :** `SOUPIR_BENCHMARK_STANDARD_V1_2026-11-04`  
**Établi avec :** v0.2.061. Ne jamais modifier V1 en douce : tout changement doit devenir V2 avec ses propres premières mesures.

## Pourquoi un nouveau banc permanent ?

Les benchmarks des versions 0.2.055–0.2.060 ont varié sans le signaler suffisamment : changement de bot, actions sociales ignorées, habitants mineurs oubliés, passages à 08:00 sans actualisation de leurs horaires, graines différentes, raccourcis de déplacement et rappels différés d'effondrement mal simulés. Leurs chiffres **ne sont pas directement comparables** à ce standard. Nous conservons les anciens journaux comme historique, mais les futures comparaisons de versions devront toutes exécuter **les mêmes fichiers V1 octet pour octet**.

## Paramètres figés

- Cinq graines `audit100:A`, `audit100:B`, `audit100:C`, `audit100:D`, `audit100:E`, même graine pour chaque paire de profils testés.
- Audit social : 100 jours, difficulté sans objet, heures 08:00, 12:00, 16:00, 19:00 en rotation, actualisation des positions NPC après changement de jour/heure/quartier ; jusqu'à trois discussions par visite ; vrais producteurs, vrais actions/rendus de dialogues ; **aucun besoin de survie**, aucune scène SugarCube des 50 histoires scénarisées.
- Découverte sociale : 90 % pour *Habitué/Explorateur fidèle/Mixte/Explorateur*, 80 % *À l'écoute*, 25 % *Travailleur discret* ; uniquement si l'action existe réellement dans le menu. Les faits seulement générés dans le monde ne sont jamais déclarés connus. Mineurs **et** adultes sont éligibles aux conversations, sans quota imposé. Les enfants ne reçoivent pas artificiellement une histoire.
- Survie : même création et même stratégie d'emploi/logement/travail, soins, repas, eau, repos, éventuels secours et expulsion, déplacements facturés, personnages mobiles selon horaires. Difficultés `easy`, `medium`, `hard`, par défaut `medium`. Une partie s'arrête à la vraie mort ou expulsion ; elle n'est pas extrapolée à J100. Ce second banc peut jouer les 50 histoires scénarisées lorsque les conditions normales du moteur se présentent.
- Toutes les actions de conversation doivent exister dans le fournisseur et être réellement rendues avant de produire une connaissance du joueur. Pas de téléportation de PNJ, de lecture des positions secrètes ou de prochaine scène, ni de date/éligibilité forcées.

## Personnalités figées

| Identifiant | Personnalité | Route, sociabilité, rapport aux histoires |
|---|---|---|
| `isole` | Isolé | Travaille et évite les discussions ; contrôle négatif |
| `travailleur-discret` | Travailleur discret | Lieux du quotidien ; une conversation tous les trois jours, curiosité limitée |
| `habitue` | Habitué | Quelques quartiers récurrents ; jusqu'à trois contacts ; recherche les suites connues, avec jeunes et adultes |
| `a-lecoute` | À l'écoute | Quartiers réguliers, témoins déjà rencontrés ; privilégie écoute et confidences |
| `explorateur` | Explorateur | Douze quartiers différents, itinéraire étendu ; peu de retours |
| `mixte` | Mixte | Alternance entre quartiers habituels et découvertes ; trois conversations maximum |
| `explorateur-fidele` | Explorateur fidèle | Explore d'abord ; en découvrant des histoires, tente de revoir de vrais témoins dans les lieux **où il les a rencontrés** ; ne sait pas où ils se trouvent actuellement |

Les routes exactes, fréquences et probabilités sont gelées dans `PROFILES_AND_CONTRACT.json`, `profiles-v1.mjs` et `explorateur-fidele-v1.mjs`. Les personnifications ne sont pas choisies au hasard entre exécutions.

## Deux couloirs non interchangeables

1. **`social-only`** : `social-100d-v1.mjs`. Teste à cadence soutenue la diversité et les suites des histoires sociales, sans survie. C'est celui à comparer aux anciens audits **sur le principe**, mais PAS numériquement sans les relancer tous sous V1.
2. **`full-survival`** : `survival-300d-v1.mjs` avec `--days 100` (ou `300`). Toutes les personnalités V1 sont admises sous `--social-style` ; besoins, travail, expulsion et temps de trajet sont actifs. Ne pas comparer les nombres de récits bruts à ceux du couloir social-only.

Dans les deux couloirs, `--world A..E` identifie une graine fixée et `--difficulty` s'applique uniquement à la survie. Le même profil de **création du personnage** `newcomer` est conservé en survie ; les *personnalités sociales* ci-dessus sont indépendantes de ce profil de création.

## Définition des métriques

Les comptages sont dans `analyze-results-v1.py` :

- `histoires rencontrées` : au moins un épisode narratif structuré réellement entendu, y compris une entrée tardive ; les anecdotes autonomes sans progression canonique ne comptent pas.
- `histoires commencées` : première étape canonique effectivement connue avant les suivantes ; si un dénouement arrive avant l'introduction, c'est une entrée tardive.
- `suites` : au moins une **deuxième étape canonique distincte** effectivement connue après la première, et non répétition de la même anecdote.
- `fins` : pour les familles sociales, l'intégralité des étapes canoniques entendues dans l'ordre ; pour *Living Stories*, un choix de clôture effectivement joué. Les fins au premier choix sont séparées des fins après suite.
- `intergen` : réactions entre générations enregistrées à part, avec première et deuxième étape ; elles **ne comptent pas à la place** du début ou de la conclusion d'un arc de jeune/adulte auquel elles font écho.
- `chapitres effectivement appris`, `conversations`, `actions offertes/choisies/rendues`, `jeunes/adultes rencontrés`, `jour de sortie`, `mort` et `expulsion` : mesures distinctes.
- Les profils appariés peuvent diverger après leur première action ; un écart n'est pas, à lui seul, une preuve causale d'équilibrage.

## Exécution

Depuis `src/` avec Node.js 22 et Python 3 :

```bash
node tests/benchmark-standard-v1/verify-contract.mjs
sh tests/benchmark-standard-v1/run-reference-100d.sh ../benchmark-standard-v1-results
```

La commande lance deux matrices distinctes de cinq mondes × deux profils, puis l'analyseur (elle peut être longue). Pour une seule exécution :

```bash
node tests/benchmark-standard-v1/social-100d-v1.mjs --world A --profile habitue --days 100 --out /tmp/social-A.json
node tests/benchmark-standard-v1/survival-300d-v1.mjs --world A --profile newcomer --social-style explorateur-fidele --difficulty medium --days 100 --paid-travel --flush-critical --out /tmp/survival-A.json
```

Pour calculer une matrice déjà obtenue :

```bash
python3 tests/benchmark-standard-v1/analyze-results-v1.py ../benchmark-standard-v1-results
```

Les fichiers exécutables ont chacun une empreinte dans `PINNED_SHA256.json`. La fonction `verify-contract.mjs` doit retourner `PROTOCOL V1 SHA256 VERIFIED` avant chaque campagne. Les SHA-256 sont également consignés dans le manifeste de livraison de la v0.2.061.

**Une future évolution (V2) doit produire un second répertoire distinct et **ne doit jamais** écraser les fichiers V1**. Si l'on découvre encore un défaut de simulateur, conserver les anciens résultats mais marquer le protocole correspondant comme invalide plutôt que le corriger silencieusement.

## Couverture et limites

Ce banc effectue les conversations avec les API véritables du jeu et une imitation du rendu DOM en Node, mais **ne constitue pas 100 jours de clics dans Chromium**. Les contrôles Chromium servent de certification ponctuelle de l'interface. Le banc social-only n'est pas une simulation représentative de la survie et ne mesure pas les conclusions des 50 Living Stories. Le banc de survie ne remplace pas la diversité des quêtes, expéditions volontaires et décisions de chaque joueur humain.
