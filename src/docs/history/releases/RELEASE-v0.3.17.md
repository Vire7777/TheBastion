# SOUPIR: The Bastion — v0.3.17 (version officielle)

**19 novembre 2026** · Base : v0.3.17 candidate issue exclusivement de la source intégrale v0.3.16.

## Version et continuité

`src/version.json` conserve la version **0.3.17** ; la promotion officielle n'ajoute ni nouveau système de jeu ni équilibrage. Tous les correctifs v0.3.17 candidats sont conservés. Il n'y a pas de retour à la v0.3.16.

## Ce qui est corrigé

- Infirmerie : retour explicite à la carte après l'admission lorsque la carte est débloquée, en préservant les conséquences de la file de soins.
- Expéditions et place centrale : fermeture des fenêtres par le bouton × de 44 × 44 CSS px, y compris sur viewport mobile visuellement plus étroit que la largeur CSS de mise en page.
- Événements et tests historiques : cohérence des quatre langues et des contrats actuels sans rétablir d'anciennes probabilités.
- Gramophone : crédits de **New Orleans Nights** (djovan, Pixabay 497011) et **Night Jazz** (AurecTheme, Pixabay 604811), sous Pixabay Content License, sans doublons « licence à vérifier ».

## Validation officielle

- **2 883/2 883** tests Node en 16 tranches, aucun échec.
- Contrôle des **563** modules JavaScript et **103** ressources : PASS.
- Audit i18n : **12 991 clés × 4 langues** = 51 964 valeurs, PASS.
- Audio : **68/68** licences documentées, 0 blocage au précontrôle automatisé commercial.
- Tweego 2.1.1 / SugarCube : deux compilations déterministes identiques, HTML SHA-256 : `e3f470612eaddbc04359a2e15f0880e5121035e6a88846f6c9d34cb8a2203ea5`.
- Contrôles Chromium mobiles et métier : voir `RELEASE_QA_v0.3.17.md`.

## Limites

Les tests Chromium automatisés n'équivalent pas à une validation sur matériel Android/WebView réel. Aucun fichier de sauvegarde des deux joueurs ayant signalé un blocage n'a été fourni. Le contrôle automatique des licences ne remplace pas une vérification juridique humaine avant diffusion commerciale ; les conditions de la Pixabay Content License restent applicables.

**Statut : version officielle de développement v0.3.17.**
