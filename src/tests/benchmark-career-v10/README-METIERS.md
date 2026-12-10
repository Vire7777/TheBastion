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
