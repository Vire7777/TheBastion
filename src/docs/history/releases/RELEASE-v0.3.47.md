# SOUPIR: The Bastion — v0.3.47 CANDIDATE

**Source unique :** `SOUPIR_The_Bastion_src_v0.3.46_CANDIDAT.zip`, conservée intacte. Correctif concentré sur le P1 de confiscation des doses d'eau de mycélium par un réseau clandestin.

## Correction P1 : confiscation d'un seul lot

Dans `src/javascript/52-drugs/13-clandestine-trade.js`, `setup.Clandestine.maybeEnforcement` sélectionnait la première dose physique, tandis que le commentaire annonçait la plus récente, et appelait ensuite `drugState.carriedLots.pop()` alors que `Inventory.removeAt` avait **déjà** retiré la fiche du lot correspondant. Une saisie pouvait ainsi retirer un flacon et deux fiches de qualité/provenance/contamination, corrompant les doses restantes.

Le contrôle sélectionne maintenant le **dernier flacon retirable** dans l'inventaire et appelle **une seule fois `Inventory.removeAt`**. Cette API retire à la fois l'objet physique et la fiche du lot à son ordinal exact. Aucune suppression supplémentaire de `carriedLots` n'est effectuée. Le comportement des contrôles aléatoires, des sanctions et des réseaux reste inchangé.

## Tests de non-régression

Nouvelle suite permanente `src/tests/suites/clandestine-confiscation-347.test.mjs` (9 cas) enregistrée dans le lanceur Node : 0/1/2/3 doses ; objets intercalés ; deux saisies successives ; sauvegarde JSON ; absence de contrôle ; achat réel suivi d'une saisie. Les tests vérifient les identifiants, qualités, contaminations et provenances des lots survivants.

- Reproduction indépendante du P1 : présente en v0.3.46, absente en v0.3.47.
- 87/87 tests Node ciblés `drug|clandestine|mycelium|inventory|carried lot|v347`, 0 échec.
- 570 modules JavaScript valides ; 103 ressources d'exécution ; 52 856 traductions FR/EN/ES/HU validées.
- Chromium : `substances039`, `inventory326`, `alcohol338`, `cigarettes340` réussis.
- Tweego 2.1.1 : deux reconstructions successives de SHA-256 identique.

**Limite :** la suite intégrale de 2 917 tests Node n'a pas été menée jusqu'à son terme dans cette session ; anciennes sauvegardes réelles et Android physique non testés. La version reste **CANDIDATE**. Les sauvegardes dont les données de lot ont déjà été corrompues par une ancienne version ne peuvent pas retrouver automatiquement leurs métadonnées perdues.

**Autres systèmes :** expéditions, forge, menus, flou par défaut, carrières, Living Stories, livres et économie des PNJ inchangés. Les fichiers de livraison antérieurs demeurent conservés.
