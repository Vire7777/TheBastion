# SOUPIR: The Bastion — audit É1 : Maison de jeu / v0.1.204

Base inspectée : v0.1.203. Correctif livré : v0.1.204. Les résultats ci-dessous
proviennent des fonctions de jeu exécutables, **pas** d'une approximation
narrative des probabilités. Ils représentent une espérance mathématique,
pas une garantie sur une soirée particulière.

## Problème reproduit dans la base précédente

Le moteur générique `InteractionResolution.resolve()` était utilisé pour les
*Cartes du registre*. Il transformait les jets exceptionnels en remboursements
×1,8, les succès en ×1,25, les partiels en remboursement intégral. Avec les
compétences commerce, observation et tromperie à 3 et un personnage frais,
la chance de succès atteignait 94 % en difficulté Difficile, 99 % en Facile.
L'espérance brute d'une mise de 20 jetons en Difficile, sans la variation
aléatoire du score, dépassait +11 jetons par manche de 30 minutes. En Facile,
le jeu des Os de cendre était également bénéficiaire, car la difficulté
augmentait une probabilité censée relever du hasard pur.

## Nouvelle règle

- **Os de cendre** : un seul dé 1–100 sur le canal RNG persistant `upper-gaming`.
  4 % de gains ×3, 38 % de gains ×2, 58 % de pertes. Aucun bonus de
  compétence, d'apparence ou de difficulté. **Avantage maison : 12 %**, soit
  −2,40 jetons par mise de 20.
- **Cartes du registre** : moyenne pondérée des compétences Commerce (4),
  Observation (3), Tromperie (3), comprises entre 0 et 6 avec les bonus de
  reliques existants. La difficulté déplace modérément la chance de gagner
  (+4/+2/0/−4 en Facile/Moyen/Difficile/Impossible), tandis que fatigue,
  stress, faim, soif et blessures peuvent la diminuer. La chance totale de
  victoire est bornée de 10 à **58 %**, avec 15 % de mises rendues.
  Une victoire exceptionnelle rapporte ×2 la mise, une victoire ordinaire
  ×1,35 (arrondie à l'entier inférieur) et une égalité rembourse la mise.
  Le meilleur profil gagne souvent **plus de manches qu'il n'en perd**, mais
  les proportions et le paiement préservent un avantage de la maison sur la
  durée (au moins 2,8 % sur les cas testés).
- Les 30 minutes d'une manche doivent tenir **entièrement** entre 18 h et
  2 h. À 1 h 30 une dernière partie est possible ; à 1 h 45 le bouton est
  désactivé et l'API refuse l'appel. Un accès non autorisé, une mise illégale
  ou un portefeuille insuffisant sont refusés **avant débit**.
- Une partie interrompue rembourse intégralement la mise, n'ajoute pas de
  résultat et ne consomme aucun tirage du casino. Les mises 5/10/20 (et 40
  pour les clients ayant un statut suffisant) sont conservées.

## Dénombrement exact et simulation

`node src/tests/casino-balance-audit.mjs --rounds=100000`

Pour chaque configuration, l'audit dénombre d'abord les 100 jets possibles
et leurs remboursements réels. Puis il effectue 100 000 tirages indépendants
et déterministes en utilisant ces mêmes 100 résultats pré-calculés. Les
paramètres énumérés sont les 4 difficultés, 7 niveaux de compétence (0–6),
2 niveaux de fatigue, les 2 jeux et les 4 mises. Cela représente
**448 combinaisons exactes et 44 800 000 manches simulées**. Chaque
combinaison présente une espérance strictement défavorable au joueur.

| Mode Difficile, mise 20 | Victoires exceptionnelles | Victoires ordinaires | Égalités | Défaites | Gain net moyen par manche |
|---|---:|---:|---:|---:|---:|
| Os de cendre, tout niveau | 4 % | 38 % | 0 % | 58 % | −2,40 jetons |
| Cartes, compétences 0 | 3 % | 31 % | 15 % | 51 % | −7,43 jetons |
| Cartes, compétences 3 | 5 % | 41 % | 15 % | 39 % | −3,93 jetons |
| Cartes, compétences 5 | 6 % | 48 % | 15 % | 31 % | −1,64 jeton |
| Cartes, compétences 6 | 6 % | 52 % | 15 % | 27 % | −0,56 jeton |

**Cas le plus favorable aux joueurs** : espérance −2,8 % de la mise
(profils expérimentés, mise 20 ou 40, santé parfaite). Le cas le plus
punitif du jeu de cartes mesuré dans cette grille atteint −47,8 % sur une
petite mise en Impossible, personnage novice et épuisé.

La variance est voulue : une suite de coups heureux peut enrichir un
personnage, y compris un très bon joueur, mais la répétition des coups
n'est plus un métier garanti. L'avantage est calculé **avant les frais
d'entrée de 0 à 4 jetons** et les dépenses de survie.

## Comparaison des revenus

Les professions de la Place centrale définissent des rémunérations par
service : journalier (4 jetons / 300 minutes, plus ration et eau),
manutention au marché (6 / 360 minutes + ration), chef d'étal (11 / 420
minutes + ration), responsable d'allée (15 / 480 minutes + ration).
Ces chiffres sont les montants nominaux du catalogue de carrières ; les
incidents et prélèvements peuvent les modifier. En face, jouer 16 manches
consécutives en huit heures à 20 jetons avec le meilleur profil de cartes
sur *Difficile* donne une espérance de **−8,96 jetons**, hors entrée et
fatigue supplémentaire, non un salaire positif.

Le casino reste ainsi une prise de risque, et non une meilleure alternative
systématique à ces emplois.

## Tests de régression et limites

Le fichier `tests/suites/audit-casino-204.test.mjs` vérifie le dénombrement
exhaustif, les quatre difficultés, les progressions de compétence, la
fatigue, les paiements réels et les issues forcées, les horaires y compris
la dernière demi-heure, le refus des appels sans accès, les interruptions
remboursées et la reproductibilité du flux RNG après capture d'état.

Le simulateur n'est pas une session de survie de 50 jours avec la santé,
l'accès au quartier et la fortune d'un vrai personnage qui évoluent ;
c'est un contrôle probabiliste **exhaustif des cotes** et un Monte Carlo
pour le moteur de jeu tel qu'il est codé. Les parties gagnantes individuelles
restent possibles et voulues. La preuve d'un vrai F5/stockage persistant
est un chantier distinct (v0.1.201, encore non confirmé dans l'environnement
restreint). Ne pas interpréter les chiffres comme un résultat de casino
réel ou une justification économique en dehors du jeu.

## Épreuve d'interface réelle

Le smoke `tests/browser-smoke-isolated.mjs` a exécuté dans Chromium/SugarCube
2.30 un clic sur un vrai bouton de mise de 20 jetons des Cartes du registre,
avec un tirage exceptionnel contrôlé : le solde est passé de 200 à 220 jetons
(mise 20, remboursement 40). Après passage à 1 h 45, un appel direct a été
refusé sans retirer d'argent et les boutons de mise sont apparus désactivés.
Les autres épreuves d'intégration du jeu et l'affichage mobile 390 px
restent couverts par le même smoke.
