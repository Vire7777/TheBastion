# SOUPIR: The Bastion v0.3.54 CANDIDATE — correction du convoi sur le viaduc

## Problème constaté

La capture du joueur en v0.3.53 montre un énorme camion SVG sommaire, ses roues devant et sous le tablier du viaduc, et une seconde route artificielle superposée au décor peint. L'échelle du véhicule et le style artistique étaient incohérents.

## Correction appliquée

- Remplacement du camion SVG très simplifié par un camion blindé à trois essieux (six roues), illustration originale OpenAI pour SOUPIR, recadrée et exportée en WebP RGBA (1200 × 463 ; SHA-256 `38b9fb334de006010a92f8ead46c17533fcaa2ad8a2e93b485d21fdc000a9316`). Aucun camion n'est peint dans les paysages de fond.
- Camion désormais dimensionné à environ 36 % de la largeur de la scène, plafond 238 px, avec alignement sur la chaussée. Sur le **viaduc**, environ 33 %, maximum 212 px, et placement plus haut pour poser les pneus au niveau du tablier.
- La route générique et le faux premier plan sont masqués **uniquement** sur le viaduc, qui possède déjà sa chaussée peinte ; le viaduc reste visible jusqu'en bas de la scène.
- Les treize panoramas existants restent actifs et leurs images sont inchangées ; les animations de parallaxe restent indépendantes du camion.
- Version de travail v0.3.54 uniquement dans le laboratoire TEST. Aucun changement aux missions officielles, au système de blessures, aux récompenses ni aux données de sauvegarde.

## Vérifications terminées

- Chromium : **13/13 paysages chargés** ; le camion est un IMG WebP détaillé et chargé, sa largeur reste entre 24 et 46 % de celle de la scène, les roues du viaduc sont dans la zone verticale attendue, la seconde route est supprimée. Le parcours retour, la récupération de blessés, la carte, la collecte unique et l'isolation de campagne restent fonctionnels.
- Tests Node ciblés : **83/83 PASS**.
- Vérifications statiques du bestiaire, de la carte et du registre des 13 décors : PASS. Nouveau contrôle permanent `verify-convoy-vehicle-354.mjs` : PASS.
- Sidebar : **11/11 formats PASS**.
- Événement médical du retour d'expédition : PASS (catastrophe 24 h, besoins non augmentés).
- I18n : **52 856 traductions / 13 214 clés**, quatre langues : PASS.
- Reconstruction Tweego : **2 compilations consécutives identiques**, SHA-256 HTML `229815185984c4412acd07982d883ac04dc63e3fe1d2d4437b592eff2436a2ae`.

## Limites et tests hérités

- Suite Node intégrale de 2 921 tests **non relancée** (les 83 tests ciblés l'ont été).
- Android physique non testé.
- L'ancien test Chromium `browser-expedition-prototypes-349.mjs` reste obsolète depuis la V2 des cartes (suppose encore 37 cases et un nombre d'événements prédéfini sur les cartes à pied) : non retenu comme validation de v0.3.54. Son successeur `browser-expedition-world-352.mjs` réussit.
- L'ancien test de couleurs `browser-expedition-choice-style-346.mjs` échoue sur une comparaison exacte RGB/rgba ; le même test échoue aussi sur la v0.3.53 originale. Il n'indique donc pas une régression du camion.

La v0.3.53 originale demeure inchangée. Statut : **CANDIDATE expérimentale**.
