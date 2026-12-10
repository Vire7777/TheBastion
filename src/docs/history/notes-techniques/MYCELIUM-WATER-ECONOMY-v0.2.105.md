# Contrat de conception technique — eau de mycélium v0.2.105

## Propriété et conservation

1. Le lot clandestin ordinaire réside dans `clandestineState.supplierLots[personId][networkId]` : `week`, `arrivalDay`, `initial`, `remaining`, `origin`. Une nouvelle livraison seule peut accroître `remaining`. `dailyStock` conserve l'interface historique, mais ne représente pas un réapprovisionnement quotidien.
2. Pour un receleur de la presse, `Clandestine.pressFenceStock` retourne le même objet que `MyceliumWorks.currentFenceStock(person).items` ; la dose vendue est décomptée sur cette ressource unique.
3. Les doses consignées par Underworld082 sont consommées seulement après épuisement des lots ordinaires. `consignedQuality` suit la même priorité que `recordSale`.
4. Une transaction contre jetons débite exactement une bourse et crédite le vendeur ou la trésorerie de son réseau ; le bénéficiaire ne peut pas payer plus que sa bourse. Les transferts sont distincts des entrées de marché hebdomadaires, qui sont explicitement des arrivages extérieurs.
5. Les doses transmises à un adulte passent dans `drugProfile.doseLots` ; une prise retire un lot. L'état de dépendance suit les prises effectivement consommées dans ce nouveau circuit. Les anciennes dépendances ne sont pas réécrites en achats fictifs.

## Bornes de simulation

- Au plus deux ventes autonomes par jour et huit doses conservées par adulte.
- Exclusion des mineurs et des habitants absents de façon durable ; pas d'histoire sexuelle liée aux jeunes.
- Ventes autonomes seulement en présence physique commune dans un quartier public, pas de téléportation de commerçants.
- Événements de tournant soumis à un délai de 14 jours, confidentialité `knownTo` limitée aux personnes concernées ou témoins présents ; aucun événement secret n'apparaît par défaut dans la Gazette.
- Histoires et réponses : les voix sont adaptées aux conséquences réellement constatées ; la nature du fournisseur n'est pas déduite d'un simple symptôme.

## Validation attendue

Tests Node : constitution et déplétion des lots, ressources presse uniques, conservation des jetons, refus des acheteurs insolvables, dons, consommation, co-présence, confidentialité, exclusion des mineurs, examen par compétences et sérialisation JSON. Chromium : chargement véritable SugarCube, achat/prise et inscription privée sans exception ; régression des correctifs politiques, mafia, Conseil et restauration des textes. Les simulations longues J365 et Android ne sont pas certifiés par ces tests.
