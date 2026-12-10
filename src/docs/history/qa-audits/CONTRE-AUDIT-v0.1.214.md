# SOUPIR: The Bastion — v0.1.214

**Correction E7 — perte de connaissances à l'expiration du registre de 640 événements.**

Base officielle précédente : v0.1.213. Code source Tweego 2.1.1 / SugarCube 2.30.0. Livraison : ZIP intégral de `src/` seulement, sans HTML JavaScript compilé.

## Diagnostic et preuve initiale

Dans `src/javascript/10-core/03-event-ledger.js`, `EventLedger.ensure().records` était plafonné à 640 enregistrements. `processed` conservait seulement les identifiants, afin de bloquer un deuxième déclenchement, mais `EventLedger.knows`, `forObserver`, `forThread`, `reveal` et `teach` ne cherchaient les informations **que dans ce tableau récent**. La propagation différée des rumeurs dans `SocialRipples.deliver` ne trouvait plus non plus l'incident d'origine une fois évincé.

Sept tests E7 ont été écrits avant la correction : **six échouaient effectivement sur la v0.1.213**, une vérifiait que les événements banals n'étaient pas archivés. Un huitième test de compatibilité des anciennes sauvegardes v3 a été ajouté pendant la correction.

## Modifications

- **Mémoire à deux niveaux** : `records` reste limité à **640 entrées récentes** pour la circulation et le diagnostic ; `eventLedger.archive` conserve, **après éviction**, une représentation compacte des faits et événements significatifs, indexée par ID.
- **Contenu historique préservé** : identité du fait, fil narratif, source, date, participants/témoins pertinents, observateurs, perceptions ou rumeurs propres à chacun, vérité réservée aux systèmes internes. Les structures `task`, `impacts` et `social` ne sont pas recopiées : leurs conséquences ont déjà été appliquées et ne doivent jamais être exécutées une deuxième fois.
- **Exclusion des événements banals** : les résultats mécaniques sans conséquence sociale ou narrative et les réponses de conversation de routine sont supprimés du registre après 640 entrées. Les rumeurs encore inconnues du joueur, en revanche, peuvent être apprises plus tard.
- **API commune** : `EventLedger.findRecord(id)` trouve un fait encore récent ou archivé ; `knows`, `reveal`, `teach`, `forObserver` et `forThread` utilisent cette mémoire. `forThread` filtre **avant** de limiter le résultat, pour empêcher 300 autres événements de cacher une promesse ancienne de son propre fil.
- **Propagation sociale** : `SocialRipples.deliver` retrouve maintenant un fait archivé et peut le raconter à un contact autorisé. Une croyance déformée ne devient jamais une vérité de jeu et une identité de coupable cachée n'est pas divulguée dans l'API destinée au joueur.
- **Sauvegardes** : `SAVE_FORMAT.version` reste **3**. Une sauvegarde v3 antérieure sans champ `archive` est complétée au premier accès. Ses enregistrements encore présents seront protégés lors des évictions futures, mais il est impossible de ressusciter les faits déjà éliminés par les anciennes versions.

## Mesure du coût de sauvegarde

`node src/tests/event-memory-audit.mjs` publie artificiellement **5 100 événements**, dont **300 faits significatifs** et **4 800 messages ordinaires**, puis teste un aller-retour JSON v3 et l'apprentissage ultérieur d'un fait archivé.

| Mesure | Résultat |
|---|---:|
| Fenêtre récente | 640 enregistrements |
| Faits réellement archivés | 300 |
| Messages ordinaires archivés | 0 |
| Empreinte JSON du dictionnaire d'archive | 114 853 octets (env. 115 Ko) |
| État de test entier, non compressé | 321 827 octets (env. 322 Ko) |

Ce **n'est pas un benchmark de sauvegarde Android** : les chiffres mesurent le JSON d'un état artificiel, pas le temps réel de `localStorage` et LZ-String sur un téléphone. Le stockage des faits majeurs est volontairement durable : le dictionnaire peut continuer de grandir pendant une campagne extrêmement longue. Il faudra mesurer la taille réelle sur des sauvegardes de 100 jours ou plus avant une diffusion générale.

## Vérifications

| Contrôle | Résultat |
|---|---|
| 8 nouveaux tests de régression E7 (dont compatibilité v3) | Réussis |
| Suite JavaScript complète | **768 / 768 tests réussis** en 16 groupes |
| Validation de l'architecture / syntaxe | Réussie ; 329 modules, 0 violation |
| Compilation Tweego 2.1.1 / SugarCube 2.30.0 | Réussie |
| Test Chromium sur vrai moteur SugarCube isolé | Réussi : fait conservé après 640 nouveaux événements, témoin informé, confidentialité des faits secrets |
| Test interface mobile 390 × 844 pixels | Réussi |
| Cinq simulations de survie sur 30 jours | Terminées sans erreur technique (3 profils nouveaux arrivants et 2 établis) |
| Vrai F5 HTTP persistant sur Windows v0.1.214 | **Non encore réexécuté** (dernier contrôle physique F5 : v0.1.209) |
| APK Android réel | Non testé ici |

La simulation Difficile du nouveau venu finit encore à **0 de santé au jour 30** dans ce profil, comme dans la version précédente : ce chantier d'équilibrage est distinct.

## Périmètre et suite

Aucun changement des textes des romans ou du bestiaire, de l'économie, des statistiques de combat, des horaires, de la génération PNJ, des probabilités des rencontres, de la météo, du son ou des images. Les **25 sons OGG, 29 illustrations WebP et le favicon** sont inchangés octet pour octet. Aucun besoin de conversion des sauvegardes v3.

Reste à traiter dans le contre-audit : **S7–S10** (compétences initiales, repos et maladies, quarantaine répétable, paiement des soins / chantiers), puis les autres problèmes de localisation et de moteur. Un nouveau test F5 sur Windows et une campagne de sauvegarde longue sur Android restent recommandés avant distribution.
