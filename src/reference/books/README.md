# SOUPIR — références littéraires officielles

Les trois tomes sont fournis par Vivien René. Ces fichiers sont les **documents sources**, non des éléments du monde jouable. Leur présence dans le SRC sert à contrôler les personnages, les lieux, les événements et le ton des textes du jeu, sans les fusionner à la simulation.

- `en/SOUPIR-1-EN.pdf`, `en/SOUPIR-2-EN.pdf`, `en/SOUPIR-3-EN.pdf` : éditions anglaises originales fournies par l'auteur, inchangées.
- `fr/SOUPIR-1-FR.docx`, `fr/SOUPIR-2-FR.docx`, `fr/SOUPIR-3-FR.docx` : manuscrits français originaux conservés en référence.
- `en/catalogue.json` : structure du texte anglais extrait des PDF, titres et provenance SHA-256 de chaque PDF.
- `src/assets/books/covers/` : les trois couvertures originales fournies par l'auteur.
- `src/assets/books/en/` : chapitres anglais lisibles dans la Bibliothèque du jeu.

Le texte des romans et le jeu restent deux œuvres distinctes. Les romans ne sont pas des dialogues ou des passages exécutables SugarCube : leur texte est affiché littéralement, sans `Wikifier` ni commande Twine.

## Mise à jour d'un roman

Depuis `src/`, après mise à jour autorisée d'un PDF anglais de référence :

```sh
python build/extract-book-chapters.py
node build/validate-book-library.mjs
```

Le script utilise PyMuPDF (`fitz`) pour reconstruire les paragraphes et les chapitres. Il n'est **pas requis** pour compiler ni pour exécuter le jeu. Le validateur Node, lui, est obligatoire pendant la compilation et vérifie les 44 chapitres, les sources officielles et les couvertures. L'index du tome II comprend son chapitre 7, présent dans le texte mais absent de la table des matières du PDF fourni.

Les sources éditoriales françaises et les PDF anglais **ne sont pas copiés dans `build/assets/`**. Seuls les trois PNG de couverture et les 44 fichiers de chapitres nécessaires à la lecture hors connexion sont distribués avec l'HTML compilé.

## Accès dans le jeu

Menu natif **Library / Bibliothèque / Biblioteca / Könyvtár** après confirmation 18+. Ouvrir, lire, naviguer, reprendre, ajuster les caractères et fermer ne change ni l'heure du jeu, ni le passage actif, ni les sauvegardes de la partie. L'état de lecture est indépendant : `localStorage['soupir-the-bastion.books.v1']` conserve le tome, le chapitre et la fraction de défilement sur cet appareil.

Le **texte intégral accessible aux joueurs est en anglais** pour cette livraison. Les étiquettes du lecteur sont disponibles dans les quatre langues du jeu. Toute traduction française publique ultérieure devra être importée depuis les manuscrits et vérifiée séparément, sans mélanger des éditions de contenu différent.

## Distribution

Vivien René a autorisé la lecture gratuite des trois volumes à l'intérieur du jeu. Les droits des romans et de leurs couvertures **ne sont pas cédés au domaine public** par cette décision. La distribution publique inclut la Bibliothèque et ses contenus. Les chapitres sont chargés localement, sur demande et hors ligne. Lors du déploiement Web ou de la création de l'APK, conserver l'arborescence complète `build/assets/books/` à côté de `SoupirTheBastion.html`, comme pour les sons et illustrations du jeu.
