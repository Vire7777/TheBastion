# SOUPIR: The Bastion — v0.1.219 — Bibliothèque des romans

**Base :** SRC officiel v0.1.218. **Version :** 0.1.219. **Nature :** nouveau contenu de lecture, aucun système de gameplay ni format de sauvegarde changé.

## Fonctionnalité

Bibliothèque accessible depuis le menu natif SugarCube après validation de l'écran 18+, avec les trois couvertures de Vivien René. Trois romans complets, **en anglais** : tome I (14 chapitres), tome II (15), tome III (15), soit **44 chapitres et 720 309 caractères** après extraction structurée des trois PDF anglais. Le tome II contient un chapitre 7 absent de son sommaire d'origine ; l'intégralité du chapitre est incluse.

La bibliothèque propose une fiche de chaque livre avec résumé sans spoiler, sommaire, navigation entre chapitres, taille de police ajustable (16–28 px), progression locale (chapitre et position de défilement), reprise de lecture, fermeture et retour à la partie. Interface EN/FR/ES/HU ; les textes des livres restent en anglais. Un avertissement signale que les livres peuvent révéler des éléments du jeu.

Le lecteur est extra-diégétique : aucun `Engine.play`, temps de jeu, RNG ou changement de variables SugarCube. La progression de lecture est dans `localStorage` et **pas dans les slots de sauvegarde**. L'ouverture ne nécessite aucune connexion internet. Chargement paresseux d'un chapitre JS à la fois, deux chapitres au maximum en cache mémoire, affichage strictement en `textContent` (pas d'exécution de texte du roman).

## Référence du canon

`src/reference/books/` contient **six originaux**, trois PDF anglais (inchangés) et trois DOCX français (inchangés). `src/reference/books/en/catalogue.json` conserve les hashes SHA-256. Le script de conversion `src/build/extract-book-chapters.py` reste reproductible, mais ne s'exécute pas pendant le build Tweego. Le validateur de bibliothèque s'exécute avant chaque build. Les PDF/DOCX ne sont pas exportés dans `build/assets` pour éviter des poids doublés : seul le contenu découpé et les couvertures sont exportés.

## Intégration technique

- `src/javascript/10-core/12-book-library-catalogue.js` : index léger et métadonnées.
- `src/javascript/10-core/13-book-library.js` : menu, lecteur et progression isolée.
- `src/styles/30-interface/24-books-library.css` : interface responsive et lecture.
- `src/assets/books/covers/` : couvertures originales de l'auteur, PNG.
- `src/assets/books/en/` : 44 scripts de chapitre, un chargement à la demande depuis l'API publique `window.SugarCube.setup.BookLibrary`.
- `src/build/assets-manifest.json` : les trois couvertures ajoutées et vérifiées.
- `src/build/validate-book-library.mjs` : contrôle intégral de l'édition et des ressources, appelé par le build.
- `src/tests/suites/books-library-219.test.mjs` : 8 tests de régression (bibliothèque, 44 chapitres, provenance, progression, sécurité, langues).
- `src/tests/browser-smoke-isolated.mjs` : ouverture réelle du menu sous SugarCube 2.30, lecture du texte anglais, changement de langue, mémorisation, taille de texte et absence de changement de la partie ; vérification de l'interface mobile 390 px.

## Restrictions et points à contrôler après livraison

- En raison du blocage de certaines origines HTTP/file par le navigateur de l'environnement automatisé, le test Chromium isolé utilise une URL `data:` pour un chapitre. Il teste le **vrai lecteur et son rendu**, mais pas la persistance d'une origine HTTP normale, qui reste à vérifier sur Windows/Android.
- Les traductions des romans eux-mêmes ne sont pas intégrées dans cette livraison. Les DOCX français sont conservés pour une éventuelle édition française du lecteur.
- La reprise de lecture reste locale au navigateur/appareil : vider le stockage local, changer d'origine ou désinstaller l'application peut faire perdre le marque-page, indépendamment des sauvegardes de partie.
- Déployer tout `build/assets/books` avec le HTML, y compris les scripts de chapitre : un HTML seul ne suffit pas pour lire les livres.

## Validation de la livraison

- 809 / 809 tests JavaScript passes, 16 groupes complets ; 8 tests nouveaux de bibliotheque.
- Validation d'architecture du bundle : 332 modules, 0 erreur ; compilation Tweego 2.1.1 / SugarCube 2.30 validee.
- Test Chromium isole sur le vrai moteur SugarCube : menu, 3 couvertures, ouverture d'un chapitre anglais complet, changement de langue a chaud, marque-page, police, fermeture sans changement de temps ou de passage.
- Test mobile Chromium 390 x 844 : cartes et sommaire sans debordement, lecteur accessible.
- Test de source : 44 scripts de chapitre, 6 originaux, couvertures PNG et hachages SHA-256 des PDF valides.
- Le fichier HTML compile doit rester accompagne du dossier `build/assets/books/`. Le seul HTML n'inclut pas les 44 chapitres.
- Le test persistant F5 sur une origine HTTP reelle sous Windows et le chargement depuis une WebView Android n'ont pas ete testes ici.
