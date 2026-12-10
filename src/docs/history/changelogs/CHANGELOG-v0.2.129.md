# SOUPIR: The Bastion — v0.2.129 (12 novembre 2026)

Base officielle : sources intégrales v0.2.128. Mise à jour graphique ciblée de l’introduction.

- Remplacement de `src/assets/intro.webp` par la nouvelle illustration du Bastion fournie par l’auteur, sans recadrage ni recompression.
- L’image est utilisée à la fois par la bannière `intro-hero` et par le fond de l’écran d’introduction via `styles/10-prologue/00-intro.css`, qui conserve ses réglages.
- Version du jeu incrémentée de `0.2.128` à `0.2.129` dans `src/version.json`.
- Aucune modification de gameplay, de dialogues, de sauvegardes, de styles ou d’images des autres zones.
- Contrôles : vérification des octets de l’image dans le source et le ZIP jouable, validateur JavaScript, compilation Tweego et smoke Chromium de l’introduction.
