# SOUPIR: The Bastion — v0.2.082

Base officielle : v0.2.081. Ajout du bar clandestin a la branche des affaires, transfert du recel a la rue et extension des missions de dealers/eau de mycelium.

## Structure de la pegre

- Neuf postes exclusifs, persistants et occupes par des membres adultes reels : deux lieutenants, casino, fosse aux insectes, bar clandestin, recel, recouvrement, courses/filatures et eau de mycelium.
- Bar, casino et fosse relevent des affaires. Recel, racket, recouvrement, filatures et dealers relevent de la rue. Les deux branches continuent de travailler dans une organisation unique et rivalisent sans guerre automatique.
- L'ancien proprietaire civil du bar reste un personnage distinct du chef mafieux du bar ; les nominations et successions v081 demeurent applicables.
- Les anciennes sauvegardes v081 conservent leurs nominations et leur poste joueur ; la migration ajoute le bar et met a jour la version du registre sans creer d'habitant.
- Le receleur des entrepots recoit ses consignes du chef de recel ou du lieutenant de rue. Les transactions utilisent la tresorerie et l'inventaire existants, sans monnaie ni marchandise fictive.

## Vraie economie et missions de dealers

- Les achats reels du joueur au bar contribuent de facon bornee a la caisse mafieuse ; les recettes ne sont jamais creees sans paiement. Deux decisions de direction du bar (discretion / partage des arriere-salles) font varier les risques et la cooperation entre branches.
- Les missions myceliennes de la rue reutilisent les fournisseurs PNJ adultes du reseau clandestin existant : liaison/negociation, transport d'une fiole vraiment possedee par le joueur, inspection puis approbation ou suspension temporaire d'un dealer.
- Une livraison retire une fiole du sac du joueur et la confie effectivement au stock du fournisseur, avec provenance et qualite conservees. Toute remuneration provient de la caisse deja disponible. Les achats ulterieurs peuvent epuiser ce stock consigne au lieu de creer une nouvelle dose.
- Les missions sont des interactions avec de vrais PNJ aux lieux reels ; elles utilisent un seul emplacement de mission, pas de date limite imposee, et exigent un compte rendu au lieutenant. Un joueur peut refuser de nuire a un dealer.
- Les responsables du reseau peuvent choisir une politique discrete ou plus risquee sans creation automatique de doses ni de revenus.
- Le lieutenant de rue, lorsqu'il est physiquement de service, reste abordable pour les affaires de la pegre meme si sa relation personnelle au joueur est mauvaise. Les indisponibilites de sommeil, maladie, absence et autres situations restent respectees.
- Toutes les nouvelles actions et descriptions sont traduites en FR/EN/ES/HU ; aucun mineur n'est distribuant ni cible de ces activites.

## Verification

- Reconstruction integrale avec Tweego 2.1.1 / SugarCube 2.30.0 depuis les sources ; manifeste et audit des dependances valides.
- 487 modules JS, 98 ressources d'execution, 66 pistes audio d'origine avec documentation de droits.
- 20 nouveaux tests v082 et 152 tests de regression themes mafia/drogues/activites, sans echec sur le corpus elargi execute.
- Parcours Chromium cibles : missions de la rue, missions de dealers, bar, recel, casino, fosse, succession ; tous ont obtenu un PASS apres stabilisation des fixtures de test.
- Protocole de benchmark STANDARD V1 : verification des 8 empreintes.
- La suite Node exhaustive de plus de 2200 tests n'a pas termine dans cette livraison. Des defauts de traductions, architecture et temoignages historiques etaient documentes en v081 ; ils ne sont pas declares corriges. Les tests de sauvegarde persistante apres F5 natif et Android/WebView ne sont pas certifies.

## Reproduire les tests

```sh
cd src
node build/validate-javascript.mjs
TEST_FILTER='v082 bar and dealers|v081 mafia succession|v080 mafia branches' node tests/run-tests.mjs
TEST_FILTER='v082|v081|v080|drug|clandestine|mycelium|lower district|insect pit|upper club|warehouse|achievements|benchmark contract' node tests/run-tests.mjs
node tests/benchmark-standard-v1/verify-contract.mjs
node build/build-story.mjs --tweego /chemin/tweego --storyformats /chemin/storyformats --output /chemin/index.html
node tests/browser-smoke-isolated.mjs --html /chemin/index.html --expect-version 0.2.082 --timeout 26000 --focus mycelium082
```
