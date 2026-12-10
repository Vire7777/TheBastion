# SOUPIR: The Bastion v0.2.081 — succession vivante de la pègre

Base: v0.2.080. Les fichiers sources et médias existants sont conservés.

## Carrière politique et postes effectivement occupés

- Huit fonctions exclusives et persistantes : lieutenants des affaires/de la rue ; direction du casino, de la fosse, du recel, du recouvrement, des filatures et du réseau mycélien.
- Les grades inférieurs conservent les missions de terrain ; l'expérience et le tribut ouvrent seulement la candidature aux postes de chef/lieutenant. Le parrain doit valider la nomination lors d'une véritable audience dans les Hauts Quartiers.
- Le titulaire évincé reste le même PNJ, avec grade actualisé, mémoire de la succession, réactions influencées par ses relations, son ambition et sa loyauté ; l'ancien poste du joueur se libère réellement.
- Un responsable réel peut décider de lui-même de proposer au parrain que le joueur prenne sa place. L'offre demeure privée tant que le joueur n'en est pas informé à l'audience ; le joueur peut décliner. La décision du parrain ne devient pas automatique.
- Nominations, départs, vacances, refus, succession et délégations sont enregistrés et bornés. Les PNJ peuvent combler des vacances ou, exceptionnellement, se disputer un poste de chef entre eux ; une nomination n'invente aucun résident.
- Le joueur devenu lieutenant ou parrain peut proposer des nominations de vrais membres. Il peut renoncer à sa fonction. Une prise de pouvoir au sommet libère correctement son ancien poste.
- Les responsabilités de chef ajoutent des possibilités concrètes : mission de filature confiée à un PNJ dont les déplacements réels doivent permettre de croiser la cible, contrôle du recel et des stocks réels. Les missions et la gestion v0.2.080 sont conservées.
- Interface et libellés entièrement ajoutés en français, anglais, espagnol et hongrois. Les anciens grades 3/4 ont été renommés pour correspondre à la nouvelle hiérarchie.

## QA

- Vérification du manifeste JavaScript et compilation intégrale Tweego 2.1.1/SugarCube 2.30.0 : réussite.
- 18/18 nouveaux tests Node de succession réussis.
- Suite exhaustive Node : 2 217/2 247 tests réussis, 30 échecs hérités de la base v0.2.080 ; leurs traces sont conservées dans le ZIP QA.
- Parcours Chromium ciblés : succession réelle, bar/mission de rue, recel, fosse/gestion, casino et Hauts Quartiers vérifiés. Les suites navigateur utilisent un HTML réel injecté dans about:blank, avec stockage simulé.
- Le smoke Chromium général ne peut pas être certifié : une progression du dossier d'enquête du Conseil a échoué hors de la nouvelle succession. Le test navigateur HTTP/F5 natif et Android/WebView n'est pas certifié.
- Les livres et 66 fichiers audio originaux sont conservés ; aucune licence nouvelle n'est créée. Le protocole de benchmark STANDARD V1 reste inchangé.

## Reproduction

Depuis le répertoire `src` après extraction complète de l'archive :

```sh
node build/validate-javascript.mjs
TEST_FILTER='v081 mafia succession' node tests/run-tests.mjs
node build/build-story.mjs --tweego /path/to/tweego --storyformats /path/to/storyformats --output /path/to/index.html
node tests/browser-smoke-isolated.mjs --html /path/to/index.html --expect-version 0.2.081 --timeout 30000 --focus succession081
```
