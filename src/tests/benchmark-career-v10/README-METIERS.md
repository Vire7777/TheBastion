# Benchmarks individuels de metiers

Les scenarios appellent le moteur reel dans le runtime Node avec DOM simule. Ils ne constituent pas une validation du comportement d'un joueur humain. Ils conservent les hooks de temps, les evenements, les besoins, les salaires, les aleas et les relations du jeu. Demarrage a la frontiere post-medicale : admission reelle, creation legale du personnage, choix d'un logement partage. Les dialogues du prologue et le rendu navigateur sont hors perimetre.

## Metier 01 - forge (valide en v0.3.83)

Barreme retenu : 6/8/12/16/21 jetons. `forge50-hydration.mjs` est le scenario de reference (Mara). Les anciens scripts restent disponibles comme historique.

Depuis le dossier `src` :

```sh
node tests/benchmark-career-v10/forge50-hydration.mjs --days 50 --seed forge-v10-A --out forge50.json
```

## Metier 02 - cuisine du restaurant commun

`kitchen50-complete.mjs` est le scenario recommande (Ivo, 30 ans, ancien cuisinier, mains sures, autre bastion). Le scenario `kitchen50.mjs` sert de temoin historique : meme profil et graine, sans recours a la salle d'entrainement. `kitchen50-training.mjs` est le deuxieme essai, qui a montre le risque de saturation du sac par les rations du salaire. Le troisieme essai conserve l'entrainement, prevoit deux gourdes de reserve, consomme les provisions de depart, achete/equipe un sac selon le budget et partage le surplus pour garder de la place.

```sh
node tests/benchmark-career-v10/kitchen50.mjs --days 50 --seed kitchen-v1-A --out kitchen-control.json
node tests/benchmark-career-v10/kitchen50-training.mjs --days 50 --seed kitchen-v1-A --out kitchen-training.json
node tests/benchmark-career-v10/kitchen50-complete.mjs --days 50 --seed kitchen-v1-A --out kitchen50.json
```

Particularites : eau en nature, pas de remise a zero de soif ; boisson des 44 points de soif ; repas publics en priorite ; deux gourdes de reserve dans le troisieme essai (une dans les deux premiers, deux avant repos si possible) ; incidents de cuisine prudents, relations amicales/professionnelles, partage de rations surnumeraires, conversations de table, formations selon les vrais prerequis de promotion. Un jour de repos par semaine et prise en compte des horaires/risques/loyer/soins/dettes. Les deux derniers scenarios sollicitent un entrainement public payant de 90 minutes quand une competence physique manque. Il ne consulte pas la bonne reponse cachee d'un debat et ne force pas les promotions.

Sorties JSON : profil, jours, actions, flux de jetons, services et resultats, promotions, prerequis, provisions versees, repas servis, livres, lecons, relations, incidents, tables, partages, alertes et erreurs de hooks, estimation des materiaux du logement. Les devis de logement ne sont pas des achats executes. L'absence de progression vers le dernier grade n'est pas un echec du banc de test. Comparer plusieurs comportements/graines avant de modifier le gameplay.

## Metier 03 - soins a l'infirmerie (v0.3.85)

Nika, 32 ans, ancienne soignante d'un autre bastion, mains sures, logement partage. Filiere `care`, distincte de `pharmacy`. Salaire historique v0.3.85 : 4/6/8/11/15 jetons, une ration par service, aucune eau garantie. A partir de v0.3.86 CANDIDAT : 6/8/11/14/19 jetons, une ration et une gourde par service acheve. Reduction des soins personnels inchangee. Recrutement via les offres publiques de petits travaux et la vraie proposition de poste. La transition post-logement reproduit le lien Open map de `InfirmaryAssignmentComplete` (les macros Twee ne sont pas executees par la fixture Node). Ainsi les incidents du quartier deviennent actifs selon les regles normales apres le jour d'admission.

```sh
node tests/benchmark-career-v10/care50.mjs --days 50 --seed care-v1-A --out care-control.json
node tests/benchmark-career-v10/care50-training-budget.mjs --days 50 --seed care-v1-A --out care-training.json
node tests/benchmark-career-v10/care50-reference.mjs --days 50 --seed care-v1-A --out care-reference.json
```

A : protocole initial. B : budget de formation plus souple, suivi des echeances de loyer, entrainement plus frequent. C : ajoute suivi du registre des dettes ordinaires, paiement selon les moyens et les provisions, ventilation exacte du loyer via le hook de facturation, et arbitrage entre apprentissages physiques et theoriques. Les dettes ordinaires ne sont pas suivies dans A et B, donc leurs soldes sont de la tresorerie brute, pas une fortune nette. C constitue le protocole de reference a evaluer ; il ne valide pas en soi l'equilibrage humain. Ne jamais modifier automatiquement des salaires, des besoins ou des promotions pour faire atteindre un objectif au personnage.

Les sorties comprennent les actions, flux monetaires, salaires verses, avantages en nature, relations, urgences, niveaux et XP, devis de logement (pas des travaux executes). Dans C, le registre des credits, les remboursements et les frais de retard sont traces. Les benchmarks forge et cuisine restent inchanges ; lors de leur prochain audit, ajouter cette comptabilite des credits sans extrapoler des conclusions a partir des anciens soldes.

## Mise a jour experimentale soins v0.3.86

Rejouer `care50-reference.mjs` avec `--days 50 --seed care-v1-A`. Seul le libelle de la remuneration en nature dans le rapport du script a change, aucune decision. Resultat : 121 jetons nets, 43 services, grade 3/5, 45 gourdes versees, 48 achetees, 20 entrainements et deux livres termines. Comparaison C v0.3.85 : 48 jetons nets, 43 services, 1 gourde versee et 90 achetees. Les salaires de pharmacie, cuisine et forge sont inchanges.


## Mise à jour soins v0.3.87 — objectif infirmière

Nouvelle grille : 6/9/12/15/20 ; une ration et une gourde par service achevé, inchangées. Nouveau script `care50-promotion.mjs` (ancien `care50-reference.mjs` conservé). Le profil original répartit les trois points en force, endurance, sang-froid ; le profil spécialisé les investit tous en sang-froid. Les deux créations sont légales, les autres décisions de la nouvelle politique sont communes. La variante spécialisée atteint infirmière J44, effectue cinq services à ce grade, finit avec 129 jetons nets et 100 % de santé. La variante originale améliorée finit grade 3 et 179 jetons nets. Le témoin à ancien scénario finit grade 3 et 143 jetons nets.

```sh
node tests/benchmark-career-v10/care50-reference.mjs --days 50 --seed care-v1-A --out care50-salary-only.json
node tests/benchmark-career-v10/care50-promotion.mjs --build original --days 50 --seed care-v1-A --out care50-targeted.json
node tests/benchmark-career-v10/care50-promotion.mjs --build composure --days 50 --seed care-v1-A --out care50-specialized.json
```

Le dernier profil est la référence de progression vers le grade 4 ; le profil original amélioré reste la référence pour comparer à profil identique. Aucun mentor découvert dans B/C et grade 5 non atteint. Ne pas modifier automatiquement les conditions de promotion pour faire réussir le test.


## Mise à jour soins v0.3.88 — avantages médicaux

Salaires conservés (6/9/12/15/20), ration et gourde gratuites systématiques supprimées ; substitutions salariales communes possibles. Pansements à tarif employé inchangé, soins profonds à moitié de l'ancien tarif employé (3 jetons normalement), lit à 1 jeton, nouvelles factures de sauvetage à -30 %. Un flacon d'eau de mycélium à chaque nouveau grade des soins, pas à l'embauche ; file de récompenses de l'infirmerie si le sac est plein. Les règles salariales et les rations de la pharmacie sont inchangées ; les tarifs médicaux concernent les deux métiers de l'infirmerie.

```sh
node tests/benchmark-career-v10/care50-perks.mjs --build composure --days 50 --seed care-v1-A --out care50-staff-benefits.json
```

Même politique de décisions que `care50-promotion.mjs`, variante composure. Le script ajoute uniquement la description du contrat et l'observation des cadeaux réels. Pas de consommation ou de vente de mycélium forcée ; vérifier séparément les cadeaux en attente et les contraintes de capacité. Le comparatif n'est pas une garantie de progression pour un joueur humain.

## Soins v0.3.89 - augmentation de 2 jetons

Grille 8/11/14/17/22 ; tous les avantages de la v0.3.88 conserves. Rejouer exactement `care50-perks.mjs --build composure --days 50 --seed care-v1-A`. Meme profil, 42 services, 70 jetons nets, grade 4 J50, aucun service dans ce grade avant la fin. 24 entrainements, 4 livres, aucun sauvetage ni dette finale. Reference v0.3.88 : 35 jetons nets, grade 3. Voir le rapport comparatif et les journaux QA. Ne pas modifier automatiquement les conditions de promotion.

### Guard — v0.3.90 candidate

- Davor, 29, former guard, another Bastion, tough; two legal composure points and one survival point. Actual post-medical admission and shared housing.
- `guard50-reference.mjs`: original guard controller, tested before and after the targeted recruitment modal fix (A/B). No score or skill injection; quiz policy deliberately permits judgement errors.
- `guard50-complete.mjs`: C, same profile/seed, changes only social and study decisions. District encounters distinguish witnessed incidents from shift mishaps. Training fee waived is observed, not income.
- Reproduce: `node tests/benchmark-career-v10/guard50-complete.mjs --days 50 --seed guard-v1-A --out ../guard-C.json`.
- Recruitment fix: action-result queue waits throughout the guard examination and resumes on exit. No career balance or translation changes.

### Guard — v0.3.90, progression R2 (benchmark only)

`guard50-progression.mjs` is additive; the historical reference remains unchanged. Same Davor, hard difficulty, seed guard-v1-A, post-medical fixture.
```sh
node tests/benchmark-career-v10/guard50-progression.mjs --strategy direct --days 50 --seed guard-v1-A --out guard-G.json
```
Other strategies: buffered (D), academy (E), career (F). The direct strategy is the new behavioral reference: grade 2 J16, grade 3 J34, 13 actual patrol shifts, 50 days alive, 100 health, 12 rent arrears. Grade 4 not reached. No engine change, no promotion bypass; all results including expulsion in E are recorded.

## v0.3.93 — Viabilité sur 5 graines

Les réglages précédents s'appuyaient sur la seule graine A, qui est favorable. Désormais, chaque métier se rejoue sur les graines A à E (`<prefixe>-A` à `<prefixe>-E`, par exemple `forge-v10-C`, `kitchen-v1-C`, `care-v1-C`, `guard-v1-C`) avant toute conclusion d'équilibrage.

Résultats v0.3.92 → v0.3.93, en vie au jour 50 : forge 2/5 → 3/5, cuisine 3/5 → 3/5, soins 3/5 → 3/5 (les 2 autres jamais embauchés), garde 4/4 (+1 arrêt du robot) → 5/5. Les soins restent payants, y compris pour les blessures reçues au travail (choix de conception). Les changements de jeu sont décrits dans `docs/history/releases/RELEASE-v0.3.93.md`.

Les quatre robots de référence (`forge50-hydration`, `kitchen50-complete`, `care50-perks`, `guard50-mentored`) exécutent maintenant les minuteurs en attente quand un modal n'a aucun bouton actif. Le colporteur arrêtait sinon le robot de garde. Les autres scripts sont conservés comme historique.

Limites connues des robots : les robots forge et cuisine ne paient pas les arriérés de loyer (risque d'expulsion après 14 jours) ; le robot soins ne fait que les petits travaux de l'infirmerie en attendant l'embauche ; aucun robot ne fait de travaux dans son logement.

### Robot forge (`forge50-hydration`), correctifs v0.3.93
- La forge ferme un jour sur sept (jours 7, 14, 21…) et ne donne pas d'eau ce jour-là. La veille, le robot garde deux gourdes, quitte à sauter un repas au restaurant (`mealSkippedForRestDayWater`).
- Le soir, avec une soif d'au moins 30, il garde une gourde pour la nuit.
- Dette de secours : il garde 5 jetons de réserve à plus de 48 h de l'échéance, 3 à moins de 48 h, et 0 à moins de 24 h. Avant, il gardait 5 jetons jusqu'à la dernière journée et ne remboursait qu'un jeton par jour, puis il était expulsé avec de l'argent en poche.
- Résultat sur 5 graines : A, B et D sont contremaîtres au jour 50. C tient jusqu'au jour 47 (au lieu de 23). E tient jusqu'au jour 24 (au lieu de 18). Pour C et E, la veille d'une fermeture, le service tourne à la catastrophe (0 jeton), et le marché refuse le crédit à cause des dettes déjà en cours : le personnage passe alors le jour de repos sans rien pouvoir boire.

### Module commun `life.mjs` (v0.3.93)
Les quatre robots de référence partagent maintenant la vie hors du métier. Un joueur qui a un emploi peut aussi faire des petits boulots, voir ses collègues, lire et chercher des mentors.
- **Factures**, dans l'ordre des conséquences : la dette de secours (5 jetons de réserve à plus de 48 h de l'échéance, 3 à moins de 48 h, 0 à moins de 24 h), puis le loyer en retard (payé en entier, sans réserve à 3 jours de l'expulsion), puis les crédits. Les crédits attendent que le loyer en retard soit couvert. Une blessure de 18 ou plus fait garder le prix de son soin.
- **Petits boulots** dans tous les quartiers qui affichent leurs offres (restaurant, entrepôts, infirmerie, quartiers bas, champignonnière, quartier haut), le lieu de travail du robot en premier. Le robot ne lit une offre qu'une fois sur place. Il les accepte jusqu'à 17 h quand il manque d'argent pour les échéances proches, et jusqu'à 15 h, s'il est peu fatigué, pour gagner plus. Il refuse les travaux que le jeu juge risqués et ne travaille pas avec une blessure de 18 ou plus.
- **Avant l'embauche**, le robot de l'infirmerie fait aussi des petits boulots ailleurs.
- **Temps libre :** conversations et lectures tous les jours (avant : un jour sur deux ou sur trois pour la forge et la cuisine).
- **Sac plein :** le robot mange une ration ou en donne une au restaurant pour garder de la place pour l'eau.

Résultats sur 5 graines, en vie au jour 50 : forge 5/5, cuisine 3/5, soins 5/5 (tous embauchés), garde 5/5. En moyenne par parcours : 13 à 16 petits boulots (environ 40 jetons gagnés), 28 à 46 conversations (avant : 11 à 41), 2 à 5 livres achetés.
Les cuisiniers C et E restent au premier grade avec un chef hostile (standing jusqu'à -59, chances de réussite souvent sous 30 %). Ils gagnent trop peu pour rattraper 24 jetons de loyer en retard, et ils sont expulsés de leur logement puis du Bastion.

## Robot générique `career50.mjs` (v0.3.93)

Un seul robot pour 10 métiers salariés, avec un adaptateur par métier dans
[careers.mjs](careers.mjs) : embauche par le vrai chemin du quartier, service,
promotion, chef d'équipe. Il réutilise `life.mjs` (factures, petits boulots,
temps libre).

```
node career50.mjs --career pharmacien --seed pharmacien-v11-A --days 50 --out r.json
```

Métiers couverts : `pharmacien`, `reparateur`, `reserve`, `manutentionnaire`,
`magasinier`, `presse-myc`, `coupe-ronde`, `eleveur-insectes`, `marchand`,
`coursier`. L'inspecteur du Conseil n'est pas couvert (ses enquêtes demandent
un robot à part).

Ce que fait le personnage :
- profil adapté : ancien métier du registre (`FORMER_OCCUPATION_RECRUITMENT`),
  un trait utile, points répartis d'abord dans les compétences des trois
  premiers postes ; l'âge respecte les limites de l'ancien métier ;
- embauche : candidature directe (ateliers, restaurant), essai (entrepôts,
  élevage), petits travaux remarqués (pharmacie), questionnaire d'un ouvrier
  (mycélium, bonne réponse seulement si le personnage la connaît), employeur
  repéré puis abordé sur la place (marché, coursiers) ;
- avant chaque service il boit et mange : faim et soif pèsent sur chaque jet ;
- études : il calcule les compétences qui manquent pour la prochaine promotion
  (puis la suivante), achète et lit les livres de ces compétences, s'entraîne à
  la caserne pour les compétences physiques et n'accepte une leçon de mentor
  que dans une compétence utile ;
- il parle à ses collègues chaque jour et à son chef tous les trois jours.

Chaque service enregistre le détail du jet (`shifts[].result.components`).

### Résultats, 5 graines × 50 jours

Les 10 métiers de `career50.mjs` (série 3) et les 4 robots de référence
(série `life4`). Grades et jetons dans l'ordre des graines A à E ;
✝ = mort ou expulsé avant la fin du jour 50, – = jamais embauché.

| Métier | En vie au J50 | Grades finaux | Jetons au J50 | Échecs au travail |
|---|---|---|---|---|
| Réparateur | 5/5 | 4 4 4 4 4 | 298 206 322 243 285 | 5 % |
| Infirmier (référence) | 5/5 | 3 2 2 2 3 | 111 62 53 7 100 | 16 % |
| Forgeron (référence) | 5/5 | 3 3 0 4 0 | 142 49 8 293 11 | 26 % |
| Garde (référence) | 5/5 | 2 1 1 1 3 | 60 73 26 60 78 | 39 % |
| Élevage d'insectes | 4/5 | 3 ✝0 2 3 3 | 81 ✝ 33 144 150 | 23 % |
| Coupe de Rondes | 4/5 | ✝0 2 0 0 2 | ✝ 23 8 0 18 | 46 % |
| Réserves du restaurant | 4/5 | 1 1 ✝0 2 2 | 23 12 ✝ 124 81 | 26 % |
| Cuisinier (référence) | 3/5 | 3 3 ✝0 3 ✝0 | 76 58 ✝ 85 ✝ | 24 % |
| Pharmacien | 3/5 | 2 ✝– 2 2 ✝– | 85 ✝ 38 35 ✝ | 7 % |
| Marchand salarié | 3/5 | 0 3 3 ✝0 ✝– | 0 39 78 ✝ ✝ | 40 % |
| Coursier | 2/5 | ✝0 ✝– 2 ✝– 2 | ✝ ✝ 32 ✝ 94 | 26 % |
| Magasinier | 2/5 | ✝1 2 1 ✝0 ✝1 | ✝ 45 14 ✝ ✝ | 44 % |
| Manutention | 2/5 | ✝1 2 ✝1 2 ✝1 | ✝ 31 ✝ 34 ✝ | 30 % |
| Presse de mycélium | 2/5 | 4 ✝1 ✝0 ✝0 4 | 206 ✝ ✝ ✝ 124 | 23 % |

Constats :
- **Sans embauche, on meurt vers J13–J20.** Les petits boulots rapportent 1 à
  5 jetons et ne sont pas toujours affichés : ils ne couvrent pas eau,
  nourriture et loyer. Touche pharmacie (offre d'aide rare), coursier et
  marchand (piste d'emploi à trouver sur la place).
- **Au premier grade, certains parcours restent bloqués** avec 50 à 75 %
  d'échecs : état physique (blessures non soignées faute d'argent, stress,
  fatigue), humeur du chef, difficulté élevée face à peu de compétences
  (coupe de Rondes, marchand, presse : difficulté −10 à −13).
- **Le réparateur est trop facile** : grade 4 (maximum) pour les 5 graines,
  250 à 320 jetons au jour 50, 5 % d'échecs.
- Les livres achetés correspondent aux compétences manquantes ; les mentors
  sont rarement trouvés (sauf réserves et élevage).


## Rééquilibrage en niveau Moyen (v0.3.93)

Objectif fixé : en niveau Moyen, le dernier grade vers le jour 50 avec environ 200 jetons. Les robots prennent maintenant `--difficulty easy|medium|hard|impossible` (défaut `hard`, la difficulté par défaut du jeu).

Changements des robots : deux séances d'étude par jour quand il reste du temps, le livre de la compétence qui bloque la prochaine promotion en premier, le tome de niveau compétence + 1 de préférence, le chef vu chaque jour quand la confiance bloque, et pour la place centrale, demander l'employeur aux passants puis l'attendre.

Résultat après rééquilibrage (niveau Moyen, 5 graines, 50 jours). ✝ mort ou expulsé, – jamais embauché. Insectes et garde plafonnent au grade 3, coursier au grade 2.

| Métier | En vie | Grades | Jetons | Échecs au travail |
|---|---|---|---|---|
| Infirmier | 5/5 | 4 4 4 4 4 | 332 279 292 262 236 | 2 % |
| Pharmacien | 5/5 | 4 4 4 4 4 | 334 312 261 271 242 | 3 % |
| Réparateur | 5/5 | 4 4 4 4 4 | 175 224 278 138 270 | 2 % |
| Garde | 5/5 | 3 3 3 3 3 | 180 178 185 194 178 | 23 % |
| Élevage d'insectes | 5/5 | 3 3 3 3 3 | 142 102 227 161 163 | 4 % |
| Forgeron | 5/5 | 4 4 3 4 4 | 233 216 121 251 89 | 6 % |
| Coupe de Rondes | 5/5 | 4 4 4 0 4 | 216 315 169 1 180 | 12 % |
| Marchand | 5/5 | 4 4 4 4 2 | 176 182 158 130 16 | 6 % |
| Cuisinier | 5/5 | 4 4 2 4 3 | 268 245 18 250 54 | 6 % |
| Magasinier | 5/5 | 4 4 3 4 1 | 263 223 152 63 28 | 6 % |
| Presse de mycélium | 5/5 | 4 4 3 3 4 | 254 150 33 36 219 | 8 % |
| Coursier | 5/5 | 2 2 2 0 2 | 163 34 129 24 195 | 10 % |
| Réserves du restaurant | 5/5 | 1 2 0 4 4 | 6 110 35 375 340 | 15 % |
| Manutention | 4/5 | ✝2 3 3 3 4 | ✝ 137 185 223 106 | 4 % |

Ce qui reste : environ un parcours sur cinq se fâche avec son chef au premier grade (confiance ou standing négatifs) et y reste ; infirmier et pharmacien dépassent 250 jetons.

## Métiers indépendants et de faction (v0.3.93)

Adaptateurs dans `specials.mjs` (inspecteur, artiste, pègre, expéditionnaire) et `careers.mjs` (marchand indépendant). Même robot générique `career50.mjs`, niveau Moyen, 5 graines, 50 jours.

| Métier | En vie | Grades | Jetons |
|---|---|---|---|
| Pègre (coup plus dur ; rang 5 = parrain, – = exilé) | 4/5 | 5 5 4 ✝– 4 | 426 9 543 ✝ 263 |
| Artiste (œuvres × 1,5) | 5/5 | 4 4 4 4 4 | 142 195 68 94 18 |
| Expéditionnaire (manutention + expéditions) | 5/5 | 3 3 1 3 3 | 200 281 96 243 261 |
| Marchand indépendant | 5/5 | 4 3 4 4 4 | 17 34 75 111 50 |
| Inspecteur du Conseil | 4/5 | 3 3 3 4 ✝2 | 130 134 15 363 ✝ |

Série finale du 2026-12-12 (après les décisions : missions de la pègre bien mieux payées, statuettes de cendre pour l'artiste, expéditions comme second emploi).

- **Pègre, sommet :** le robot vise le casino (graines A, C, E) ou la fosse (B, D) au rang 3, puis le poste de rue au rang 4, et tente un coup d'État quand ses chances atteignent 60 %. Les 5 graines obtiennent leur poste (fosse pour B et D, casino pour les autres) puis la rue. Parrain : A, B et D (mutinerie à 90–99 %). C échoue à 65 % et E à 63 % : exilés, C meurt ensuite de soif. Les parrains touchent 220 à 330 jetons de parts en 50 jours, mais le robot en dépense une bonne part en entraînement physique ; ils finissent à 9–24 jetons. Le robot parrain ne descend au bar qu'une nuit sur deux, pour ordonner une collecte quand la caisse est basse.
- **Robot, sommeil :** `Housing.rest` n'accepte que 2, 4, 6 ou 8 heures ; le robot demandait parfois 3, 5, 7 ou 9 heures, et ne dormait alors pas. `sleep()` arrondit désormais à la durée valide inférieure.
- **Pègre :** le robot dort l'après-midi et attend l'ouverture du bar pour rendre la part du réseau chaque nuit ; il ne cambriole qu'avec 15 jetons d'avance et pas deux fois de suite après un échec ; il demande les postes de rang 3 et 4 au patron en audience (`UnderworldSuccession.request`), car `U.promote` s'arrête au rang 2.
- **Artiste :** quand il a moins de 60 jetons, il modèle d'abord ses 3 statuettes de cendre du jour (4 jetons pièce), puis travaille ses œuvres. Il survit partout, mais finit entre 50 et 65 jetons : loin des 200 visés.
- **Expéditionnaire :** emploi de manutention, plus 2 à 4 expéditions (113 à 298 jetons de contrats). Inscription refusée seulement avec une blessure ouverte ; il dort avant un départ lointain.
- **Marchand indépendant :** l'étal n'est acheté que vers les jours 40 à 48 et vend peu.
- **Tous les robots :** un soin non urgent attend si l'argent doit couvrir le loyer prélevé dans les 2 jours ou la part due au réseau.
- Le robot dessine sans écran : `career50.mjs` neutralise le dessin de la carte d'expédition et ajoute `createElementNS` au faux navigateur.

## Artiste : jet de création et niveaux (v0.3.93)

Chaque œuvre passe maintenant par un jet (voir la note de version). Artiste, 5 graines, 50 jours :

| Niveau | En vie | Grades | Jetons | Issues des créations |
|---|---|---|---|---|
| Facile | 5/5 | 4 4 3 3 4 | 167 113 130 126 170 | réussite médiane 99 % |
| Moyen | 5/5 | 4 4 4 3 4 | 53 244 86 59 124 | 80 % ; 8 % d'échecs, 1 % de catastrophes |
| Difficile | 5/5 | 4 4 4 3 4 | 151 158 137 77 63 | 58 % ; 18 % d'échecs, 5 % de catastrophes |
| Impossible | 5/5 | 4 4 4 4 4 | 99 126 76 72 87 | 18 % ; 46 % d'échecs, 18 % de catastrophes |

Le jet suit bien la difficulté, mais les jetons finaux ne la suivent pas : l'artiste ne crée que 13 à 34 œuvres en 50 jours, faute de pièces. La casse des expéditions est vide 78 à 85 fois par parcours (`block:yardNoStock`). Son revenu dépend donc surtout de l'approvisionnement en pièces et des statuettes de cendre, pas de la qualité de ses œuvres.

### Approvisionnement en pièces (correctif du robot)

Le manque de pièces venait du robot, pas du jeu. Il n'achetait qu'à la casse des expéditions, alors que le jeu offre aussi des lots quotidiens au marché (4) et au vide-grenier des bas-fonds (3, à partir de 16 h), et la fouille de 4 lieux (entrepôts, forge, presses, casse ; 15 minutes par essai). Le robot essaie maintenant ces sources dans cet ordre : marché, vide-grenier, casse, fouille. Il garde 3 places libres dans son sac pour l'eau et la nourriture : sans cela, les pièces remplissaient le sac et l'artiste mourait de soif ou de faim avec de l'argent en poche.

| Niveau | En vie | Grades | Jetons |
|---|---|---|---|
| Facile | 5/5 | 4 4 4 4 4 | 123 136 240 91 183 |
| Moyen | 5/5 | 4 4 4 4 4 | 120 268 91 87 112 |
| Difficile | 5/5 | 4 4 4 4 4 | 85 144 101 71 80 |
| Impossible | 4/5 | 4 4 ✝4 4 4 | 36 39 ✝ 56 99 (C : robot bloqué devant une fenêtre) |

En Moyen, chaque parcours achète 17 à 26 lots, 10 à 20 pièces à la casse, fouille 8 à 28 fois et crée 27 à 35 œuvres. Les jetons suivent maintenant la difficulté (moyennes 155, 136, 96, 58), mais restent sous les 200 visés en Moyen.

## Robots : chef hostile, fenêtres bloquées, eau (v0.3.93)

- **Cadeaux au chef hostile** (`life.giftHostile`, robot générique et robots forge, cuisine, infirmerie ; la garde n'a pas de chef en personne) : quand l'affinité ou la confiance du chef, ou le standing, est négatif, le robot lui offre tous les 3 jours le cadeau le mieux noté par `giftScore` (au moins 2). Nourriture, eau et jetons ne valent presque rien comme cadeau : faute de mieux, s'il lui reste 20 jetons au-dessus de ses besoins, il achète au marché l'objet lié au métier du chef qui lui plairait le plus (score d'au moins 4). Résultat en Moyen : 57 cadeaux, 3 achats. Les parcours vraiment bloqués (coupe de Rondes D, réserves C) sont trop pauvres pour acheter un cadeau qui compte : ils restent bloqués.
- **Fenêtre d'extorsion** : les 8 blocages (« modal drain limit ») venaient tous de l'extorsion des bas-fonds, où « les convaincre » pouvait être retenté à l'infini. Le jeu grise maintenant une option sociale ratée ; le robot passe à l'intimidation, puis à la bagarre. Plus aucun blocage sur 190 parcours (Moyen et Impossible).
- **Eau** : le robot générique ne libérait qu'une place dans son sac avant d'acheter ses gourdes ; avec 12 rations en poche, le marchand A n'en portait qu'une et mourait de soif avec 85 jetons. Il libère maintenant une place par gourde manquante.

Série finale en Moyen (niveau par défaut), 5 graines, 50 jours : **91 parcours sur 95 en vie** (marchand 5/5). Les 4 morts finissent sans un jeton et avec des dettes (coupe de Rondes D, inspecteur C, pègre D, presse C).

## Racolage : réputation de rue (v0.3.94, en préparation)

Robot `tapin` (`specials.mjs`) : ancien travailleur du sexe, trait charismatique. Il jauge chaque client,
refuse ceux qu'il lit comme dangereux, marchande une fois, demande une avance quand le client veut payer après,
joue la scène d'intimité avec attention, reçoit ses habitués dès qu'il a la chambre, négocie la part de la pègre,
prend un jour de repos quand son usure atteint 60 (s'il a 25 jetons) et ne fait que 2 rencontres par jour au-delà de 40.
Les bagarres sont jouées avec les règles d'échange du jeu et un timing aléatoire (approximation d'un joueur moyen).

Résultats (5 graines, 50 jours) :

| Niveau | En vie | Palier atteint | Jetons au J50 | Gagné brut | Perdu (chambre, pègre, vols) |
|---|---|---|---|---|---|
| Moyen | 4/5 | maison ×2, clientèle choisie ×1, chambre ×2 | 22 42 27 30 ✝ | 640 à 860 | 240 à 360 |
| Difficile | 5/5 | maison ×3, clientèle choisie ×2 | 31 204 48 17 25 | 920 à 1 040 | 300 à 470 |

- Personne n'ouvre la maison : une fois le dernier palier atteint, le robot n'a jamais 95 jetons d'avance.
- La réputation monte à 100 vers le milieu de la partie ; ce sont les rencontres et les habitués qui fixent le palier.
- La pègre prend 97 à 249 jetons par parcours (15 ou 25 %). Très peu de violence : 0 à 3 dangers sur 55 à 90 rencontres.
- Moyen E meurt au jour 32 : usure à 96, plus d'argent pour se reposer, effondrement de faim.
- Le Difficile ne rapporte pas moins que le Moyen : à vérifier.

### Racolage : tarifs et risques (v0.3.94, deuxième passe)

Décisions de l'auteur : tarifs nettement plus hauts (×1,7), en échange de risques bien plus grands ; la maison est
l'avantage du métier, proposée tôt et à bas prix par la pègre (25 jetons, 20 % de part), pour garder le travailleur à l'œil.

Nouveaux risques : clients plus violents (+5), maladies vénériennes (chlamydia, blennorragie, syphilis) soignées par les
soins approfondis de l'infirmerie puis contagieuses 3 jours, clients qui reviennent se plaindre (à raison ou non),
proches de clients mariés, fausses accusations de vol, vol possible dans la chambre (agilité + fourberie ≥ 6),
descentes de garde (amende et interdiction, passe gratuite ou fuite), arrêts de travail après une agression.
En contrepartie, chaque client satisfait fait monter la réputation dans les bas quartiers (jusqu'à 40).

Robot : réponses prudentes (s'excuser et payer s'il a 20 jetons, calmer les proches, se laisser fouiller,
passe gratuite si l'usure est sous 50) ; il ne vole jamais ; il accepte la maison de la pègre s'il a 35 jetons.

| Niveau | En vie | Jetons au J49-50 | Gagné brut | Perdu |
|---|---|---|---|---|
| Moyen | 5/5 | 444 206 142 16 37 | 960 à 1 430 | 480 à 570 |
| Difficile | 5/5 | 246 240 32 241 47 | 970 à 1 340 | 430 à 550 |

- 6 à 14 ennuis par parcours (proches, accusations, descentes, plaintes) et 0 à 3 bagarres, presque toujours perdues.
- 21 à 37 jours de repos sur 50 : l'usure (+4 par rencontre) impose de s'arrêter souvent.
- Les 10 parcours acceptent la maison de la pègre ; elle rapporte 0 à 116 jetons avec 0 à 2 personnes.
- Aucune maladie déclarée dans ces 10 parcours : les habitués dominent, et peu d'entre eux sont porteurs.
- Le Difficile reste aussi rentable que le Moyen.

### Racolage : troisième passe (v0.3.94)

Ajouts demandés par l'auteur :
- les proches de personnes mariées peuvent accuser à tort (le « client » n'est jamais venu) ; on les calme plus facilement ;
- les gardes qui exigent une passe : deux la première fois ; céder les fait revenir 2 à 5 jours plus tard, un de plus
  à chaque fois, jusqu'à une agression collective (texte sobre, sans détail) : 6 à 7 jours d'arrêt, usure +25,
  stress +30, blessure. On peut les acheter (8 jetons par garde) ou refuser (échec : passage à tabac, amende,
  4 jours d'interdiction). Ils ne s'intéressent qu'à un travailleur connu (8 rencontres ou plus) ;
- maladies plus fréquentes : environ 17 % de porteurs au lieu de 7 %, et une seconde chance de contagion ;
- Difficile plus dur pour ce métier : tarifs −3 jetons, risques ×1,5 (×2 en Impossible), usure supplémentaire.

Robot : il paie les gardes s'il peut, sinon refuse ; il se défend s'ils reviennent en nombre ; il ne va à
l'infirmerie que pendant ses heures d'ouverture et arrête de travailler à temps pour racheter de l'eau.

| Niveau | En vie | Jetons au J50 | Gagné brut | Maladies soignées |
|---|---|---|---|---|
| Moyen | 5/5 | 57 371 141 57 212 | 960 à 1 350 | 3 parcours sur 5 malades |
| Difficile | 4/5 | 35 288 22 5 ✝(J13) | 820 à 1 220 | 3 parcours sur 5 malades |

- Dans cette série, aucune visite de gardes exigeants n'a eu lieu (seulement des descentes ordinaires) : le
  mécanisme est vérifié par les tests 155.2 et 155.3, pas encore par le robot.
- La mort en Difficile (graine E) : trois descentes en dix jours, puis plus d'argent pour manger.

### Racolage : quatrième passe (v0.3.94) — gardes et niveaux

- Descentes limitées à une tous les 3 jours (en Impossible, jusqu'à 10 descentes en 9 jours avant).
- Les gardes passent aussi d'un jour à l'autre chez un travailleur connu qui a travaillé ces 2 derniers jours,
  habitués compris (3 % par jour sous protection de la pègre, 6 % sans, ×difficulté) ; ils reviennent le jour annoncé.
- Lors d'une descente, ils exigent une passe 1 fois sur 2 sous protection, 7 fois sur 10 sans.
- Robot prudent : il paie s'il peut ; fauché, il cède la première fois puis refuse ; il se défend s'ils reviennent en nombre.
- Profil « cède toujours » (`SW_GUARD_POLICY=comply`) pour vérifier l'escalade.

| Série | En vie | Jetons au J50 | Exigences / agressions |
|---|---|---|---|
| Robot qui cède, Moyen, 10 graines | 10/10 | 278 321 102 33 17 235 252 223 42 123 | 7 parcours exigés, 4 jusqu'à l'agression (1 à 2 fois) |
| Moyen, 5 graines | 5/5 | 16 541 170 33 145 | 4 parcours exigés, aucune agression |
| Difficile, 5 graines | 4/5 | 23 266 16 ✝(J31) 0 | 5 parcours exigés, aucune agression |
| Facile, 5 graines | 5/5 | 45 421 147 23 403 | 1 |
| Impossible, 5 graines | 0/5 | morts entre J9 et J24 | — |

Les parcours avec agression passent 35 à 39 jours d'arrêt pour blessures sur 50.

### Racolage : réglage de l'Impossible (v0.3.94)

Demande de l'auteur : en Impossible, au moins 3 racoleurs sur 5 doivent survivre.

- Les gardes ne suivent plus pleinement la difficulté : leur fréquence est plafonnée à ×1,2, avec 4 jours au
  moins entre deux passages ; un refus raté coûte 2 jours d'interdiction au lieu de 4.
- Impossible : risques ×1,15 (au lieu de ×2), tarifs du Moyen, et +6 pour attirer un client, car le malus général
  de ce niveau frappait surtout ce jet (une recherche sur deux échouait, contre 8 sur 10 qui réussissent en Moyen).
- Les tarifs pèsent énormément sur les premiers jours : −3 jetons → 2/10 survivants, −1 → 5/10, 0 → 6/10.

| Niveau (10 graines) | En vie au J50 | Jetons des survivants |
|---|---|---|
| Difficile | 8/10 | 6 215 35 18 30 32 68 37 |
| Impossible | 6/10 | 36 143 38 229 187 43 |

Les survivants de l'Impossible finissent parfois plus riches que ceux du Difficile : c'est le prix de la survie
à 6/10 (avec les tarifs du Difficile, presque tous meurent avant le jour 20).

## Crises de ville (v0.3.94)

Série complète en Moyen avec les crises de ville (`docs/current/CRISES-VILLE.md`) : 91 parcours sur 95
en vie au jour 50, comme sans crises. Chaque parcours vit 1 à 3 crises. Trois des quatre morts tombent
pendant une crise ou juste après (presse C et pharmacien E au froid noir, manutention B à la toux grise).
Les rapports des 5 robots contiennent maintenant `cityCrises` (historique, crise en cours, marques).

Série suivante avec les 11 crises (tempête de cendre, six invasions du bestiaire) et les fermetures de
lieux : 92 parcours sur 95 en vie au jour 50. Les métiers dont le lieu ferme (forge, insectes,
entrepôts, champignonnière) survivent tous grâce aux petits boulots.
