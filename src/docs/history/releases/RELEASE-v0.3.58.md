# SOUPIR: The Bastion v0.3.58 CANDIDATE

## Correctif de position sur le seul viaduc ferroviaire

Base: sources completes v0.3.57 CANDIDATE, dont le manifeste de version affichait encore 0.3.56.

- Uniquement sur `rail-viaduct`, remontee du camion original: `bottom:27%` -> `bottom:35%`.
- Camion historique SVG a deux roues conserve, sans retouche de sa silhouette ou de sa taille.
- Les 12 autres paysages conservent le positionnement generique `bottom:7%`, leurs images et leurs animations, notamment les vitesses variables du defilement.
- Aucun systeme d'expedition officielle ou de campagne modifie; correction limitee au laboratoire TEST.
- Metadonnees de version mises a jour vers v0.3.58 et tests de regression actualises.

## Validation

- Comparaison de fichiers avec la source v0.3.57: aucune modification de gameplay.
- Tests statiques du camion original et des positions specifiques.
- Compilation Tweego et essais Chromium consignes dans la verification de livraison.

## Final validation note

The actual Chromium rendering was inspected for the railway viaduct and the deep forest. All 13 generated convoy screenshots were validated. The two Tweego builds were byte-identical. The source ZIP is intended as the sole user deliverable (no playable ZIP requested).
