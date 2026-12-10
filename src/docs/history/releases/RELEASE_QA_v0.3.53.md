# Vérifications — SOUPIR: The Bastion v0.3.53 CANDIDATE

## Périmètre

Correctif ciblé de la rotation des environnements du laboratoire TEST : `ruins` est de nouveau actif avec les douze décors précédents. Aucune modification des mécanismes d'expédition, ni des images existantes. Le fichier `src/assets/backgrounds/convoy/ruins.webp` est inchangé (SHA-256 `b5d043bda52aae7492bdd85bdbe0da280f78afa5c89d4a13735072bce6471f1c`).

## Vérifications réalisées

- Test statique `verify-expedition-landscapes-352.mjs` : **PASS**, 13 environnements actifs distincts ; 7 WebP 0.3.52 inchangés et empreintes validées ; source `ruins.webp` présente.
- `verify-expedition-world-351.mjs` et `verify-bestiary-reference-350.mjs` : **PASS**.
- Test Chromium `browser-expedition-world-352.mjs` sur le HTML reconstruit : **PASS** ; 13/13 décors chargés en WebP incorporés, y compris capture `05-environment-ruins.png`. Les cartes hexagonales, le brouillard de guerre, la récupération des blessés, la récolte non renouvelable, l'aller/livraison/retour et l'isolation de la campagne sont également validés.
- Suite Node ciblée : **83/83 tests réussis** (filtre `expedition|v345|v346|v347|v348|scene images` ; sélection de 83 parmi 2921).
- I18n : **52 856 traductions, 13 214 clés, quatre langues**, vérifiées.
- Compilation Tweego : **2 reconstructions consécutives identiques**, SHA-256 du jeu `79893d89ec62b7a7557a9d2ad930e0281706cdd90a62b7cc1b832a8f3be8ce95`.

La **suite complète 2 921 tests n'a pas été relancée** sur cette modification d'affichage. Android physique n'a pas été testé. La version reste CANDIDATE et le prototype TEST reste isolé de la campagne.
