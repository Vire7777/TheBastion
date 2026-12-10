# SOUPIR: The Bastion — Benchmark n°4 : la garde
**8 décembre 2026 — v0.3.90 CANDIDAT** · Analyse de deux parcours J50 et d'un témoin de panne.

## 1. Base et protocole
Archive de reprise vérifiée (SHA-256), version réelle 0.3.89. Références : contexte de reprise, contrat CAREER-BENEFITS, rapports forge .83, cuisine .84, soins .89. Code moteur examiné : EntranceBarracks (données, état, économie, carrière, événements, interface), Careers, Learning, Mentors, Economy et Survival. Aucune réécriture des professions antérieures.

Davor, 29 ans, ancien garde d'un autre Bastion, trait résistant à l'effort (tough), musculature moyenne. Trois points libres légaux : 2 sang-froid, 1 survie. Combat 2, endurance 3, sang-froid 2, survie 1, observation 1, intimidation et volonté de l'occupation. Capital 12, logement partagé, équipements d'admission (manteau et gants). Départ post-examen médical, admission réelle, économie et hooks réels. Simulation Node, DOM et horloge UI émulés, aucun gain artificiel ni dés manipulés. Graine guard-v1-A. Questionnaire : politique de protection de la porte, vérification des inconnus, prévention des sorties dangereuses, mais choix de couvrir le collègue et d'expliquer à la foule, sans consultation de la propriété best. Score 3/5 dans C.

## 2. Règles constatées dans le code (grades affichés)
| Grade | Salaire nominal | Rations | Durée | Services cumulés | Standing |
|---|---:|---:|---:|---:|---:|
| Auxiliaire de veille | 5 | 1 | 4 h | 0 | entrée |
| Garde de la porte | 7 | 1 | 5 h | 4 | 5 |
| Garde de patrouille | 9 | 2 | 5 h 30 | 10 | 15 |
| Sergent de veille | 12 | 2 | 6 h | 22 | 30 |

Horaires 05h–19h. Une seule garde par jour, salaire influencé par sabotage et économie ; pas de gourde garantie. Le résultat de garde affecte le standing (-5/-2/0/+2/+4) mais pas directement le salaire brut dans workShift, contrairement aux petits travaux. Quatre grades, pas cinq. Aucun minimum de compétence explicite par promotion ; elles dépendent du standing et du nombre de services. Les compétences déterminent les probabilités de résultat. Les entraînements sont gratuits aux grades 1–2, coût normal 4 jetons, durée 90 min. Remise de district après trois services, 3/5/7/9 %, liberté d'accès salle d'entraînement, cartes dès grade 3 (navigation2/3). Pas de supérieur ou équipe fixe dans l'état spécifique de la garde, contacts par occupation visible.

## 3. Blocage et correction ciblée
A (base .89, contrôleur de référence) : le recrutement passe le filtrage mais chaque ouverture du dialogue est remplacée par le résultat action318. Aucun questionnaire parcouru, aucun engagement. Neuf cycles terminés, mort J10, et non un benchmark J50. Ce n'est pas une preuve d'équilibrage.
Le problème est reproductible par le véritable wrapper ActionResults.begin/end (DistrictUI.addButton l'utilise également). ActionResults.showNext n'excluait pas les quatre modals du concours. Correctif : report pendant ces seuls modals ; programmation du vidage après fin ou abandon. Résultats conservés, pas d'effacement de file, pas de fermeture globale. Le test ciblé vérifie les quatre phases et la reprise de la file. B rejoue le même script et graine avec le correctif avant changement de version : métadonnée 0.3.89, runtime corrigé identique à .90 hors numéro. C comporte exclusivement de nouvelles décisions du contrôleur : priorité aux ouvrages moins chers et à la théorie, échanges plus fréquents, préférence pour contacts déjà réceptifs, demande de nom et nouvelles options de discussion. B et C ont terminé les 50 cycles. Le témoin A est conservé.

## 4. Résultats
| Indicateur | B référence | C amélioré |
|---|---:|---:|
| Cycles / fin | 50 / J51 06h15 | 50 / J51 06h00 |
| Grade final | 2/4 | 2/4 |
| Promotion G2 | J4 11h45 | J4 12h15 |
| Services G1 / G2 | 4 / 39 | 4 / 39 |
| Services totaux | 43 | 43 |
| Temps nominal | 211 h | 211 h |
| Temps entre snapshots incluant éventuels effets | 211,25 h | 211 h |
| Revenu salarial | 291 | 291 |
| Salaire moyen par service | 6,77 | 6,77 |
| Jetons par heure de service | 1,38 | 1,38 |
| Exceptionnels | 4 | 7 |
| Réussis | 9 | 12 |
| Partiels | 9 | 6 |
| Échecs | 11 | 12 |
| Désastres | 10 | 6 |
| Standing final | -38 | -2 |
| Caisse / dettes (commerce, médical, loyer) | 2 / 0,0,12 | 11 / 0,0,12 |
| Fortune nette hors stock | -10 | -1 |
| Santé / sauvetages | 100 / 0 | 100 / 0 |
| Rations de service / gourdes | 43 / 0 | 43 / 0 |
| Gourdes comptant / crédit | 88 / 5 | 88 / 6 |
| Repas publics (tous payants) | 54 | 56 |
| Entraînements gratuits | 43 | 46 |
| Frais d'entraînement évités | 172 | 184 |
| Livres terminés | 1 | 2 |
| Conversations (collègues dans C : 32) | 22 | 34 |
| Contacts distincts | 15 | 11 |
| Incidents observés à la porte | 42 | 40 |
| Recherches de mentor | 10 | 3 |
| Leçons de mentor | 0 | 0 |

Les deux variantes ont travaillé tous leurs jours non dédiés au repos, 7 jours de repos. La réduction des désastres ne constitue pas un effet causal pur de l'apprentissage : la graine reste identique mais les décisions modifient les tirages. Les scènes de district sont des observations et événements contextuels, pas des missions de garde réellement résolues. Les résultats professionnels sont les jets de service. B et C n'ont aucun blocage de moteur ni erreur de hook. C : santé journalière minimale 91 (pas minimum instantané), 100 finale ; une ration et deux gourdes finales.

## 5. Comptabilité et logement (C)
| Flux | Jetons |
|---|---:|
| Capital | +12 |
| Services | +291 |
| Petits travaux | +4 |
| Eau comptant | -88 |
| Repas | -56 |
| Rations comptant | -7 |
| Action crédit nourriture (débit observé) | -2 |
| Remboursements crédits | -14 |
| Loyer automatique | -60 |
| Loyer en retard remboursé | -12 |
| Livres | -16 |
| Soins profonds | -10 |
| Racket domestique | -21 |
| Intrusion | -10 |
| Solde | **11** |

Réconciliation : 307 recettes/capital - 296 dépenses = 11. Loyer résiduel 12, autres dettes nulles : net -1. Deux jetons nominaux non payés sur salaire (293 nominal). Pas de substitution supplémentaire dans les enregistrements. Stock et économie d'entraînement séparés, ne constituent pas du cash. Le logement est resté partagé, sans amélioration. Devis à J50 : pièce de vie 6, cuisine 16, porte 33, literie 36, récupérateur 39, stockage 46, chauffage 77. Aucun ne peut être financé avec réserve de loyer et subsistance. Aucun achat ni travail de construction effectué.

## 6. Progression et relations
C : combat 2→3 (+282 XP vers le niveau suivant), endurance 3→3 (+291 XP), sang-froid 2→3 (+10 XP), survie 1→2 (+83 XP). Les deux livres composure2 et survival2 coûtent 8 chacun, 4 heures chacun, terminés. 46 sessions gratuites validées, 69 heures nominales, 69h45 entre snapshots (événements compris). Économie effective de frais 184 jetons ; rien ne prouve que le personnage aurait pu financer ces mêmes sessions autrement. Réduction locale active 5 %, pas d'achat local identifié permettant de chiffrer un gain ; cartes non débloquées. Les conversations sont plus fréquentes mais aucune amitié pleinement établie/aucun mentor découvert n'est démontré : Mara Ravic familiarité 18, affinité 26, confiance 20, respect 8 ; Viktor Matic familiarité 35, affinité 12. Refus respectés ; aucun flirt. 4 partages de ration ; 7 tentatives de table. Le script reste limité dans la construction de liens durables et la recherche de mentors.

## 7. Diagnostic et recommandations (non implémentées)
1. **Ne pas augmenter les salaires d'emblée.** Les 291 jetons sont bien inférieurs à la forge (495), cuisine (393), soins (549), mais la garde donne 43 rations, ainsi que 184 jetons d'entraînement effectivement évités. Son solde net est structurellement fragile dans ces deux parcours ; surtout, les grades supérieurs ne sont pas atteints.
2. **Standing et difficulté sont à examiner avant tout.** C culmine à 10 après un seuil requis de 15 pour le garde de patrouille ; le nombre de services (43 vs 10) est largement suffisant. Au grade 2, le jet est d20 + moyenne des 4 compétences × 2 + modificateur de difficulté. Pour une moyenne 2,5 et aucun modificateur, l'espérance de standing est négative ; moyenne 3 = +0,35 par service. Au grade 3, moyenne 3 donne -0,55 ; au grade 4, moyenne 4 donne -0,55. Valeurs analytiques (dés uniformes, absence de sabotage, non statistiques mesurées). Une promotion peut donc rendre les performances durablement plus difficiles. Ne pas supprimer les dangers ni attribuer des XP.
3. Tester une trajectoire de montée en compétence avant promotion (éventuellement différer légalement l'acceptation), apprentissage précoce du sang-froid et survie, davantage de liens durables et mentorat non omniscient, variante avec autre graine. C réduit les désastres sans résoudre le seuil. Un arrêt au grade 2 n'est pas intrinsèquement une panne. Si le résultat persiste, discuter d'une difficulté de routine plus progressive, d'une sanction de standing moins asymétrique ou de promotions exigeant compétence et expérience, et tester chaque changement isolément.
4. Le budget eau, repas et loyer épuise le salaire. Après évaluation des grades 3/4, tester soit une amélioration salariale modérée, soit une gourde de service en nature, comparée au témoin identique. Ne pas reproduire automatiquement les privilèges des soins ou de la forge.
5. Les rencontres de garde sont surtout des vignettes et des scènes de district. Des incidents professionnels à résolution propre (filtrage de la porte, contrôle de patrouille, désescalade) pourraient donner de l'identité et éventuellement agir sur le standing, à concevoir avec le créateur. Ne pas prétendre que les observations sont déjà des interventions.

Comparaisons historiques : forge 43 services grade 5, 201 en caisse ; cuisine 41 grade 4, 125 en caisse ; soins 42 grade 4, 70 nets. Les deux premières caisses ne sont pas des fortunes nettes auditées. La garde C 43, grade 2/4, 11 en caisse, -1 net. Aucun classement définitif à partir d'une graine.

## 8. QA
Compilation commerciale Tweego réussie, 576 modules, aucun problème de route ni de syntaxe détecté, 183 assets. Les sept tests sélectionnés passent sur 2940 disponibles, y compris le concours, le report de la file et les avantages d'entraînement. Aucun changement de texte dans les quatre langues. Test Chromium préparé mais non exécutable : le lanceur /usr/bin/chromium existe mais son binaire /usr/lib/chromium/chromium est absent. Pas de validation navigateur, suite intégrale ni Android. Deux simulations complètes avec callbacks réels, pas un test humain. Fichiers JSON bruts et logs fournis, contrôleurs A/B et C intégrés sans modifier les scripts historiques. Les résultats du contrôleur C sont la référence de cette étude. Aucune modification d'équilibrage.
