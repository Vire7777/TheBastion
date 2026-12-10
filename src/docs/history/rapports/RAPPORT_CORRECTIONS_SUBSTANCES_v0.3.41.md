# SOUPIR: The Bastion — Correctifs d'audit v0.3.41 (candidate)

**Source de référence :** archive source intégrale v0.3.40 candidate, conservée sans modification. Les changements sont limités aux substances, à la conservation des propriétés des objets, aux cadeaux liés aux dépendances, à des textes/contrôles associés, et aux dates cassées du Conseil.

**Exclusion explicite :** aucun changement aux Living Stories, à leurs mécanismes de suite, à leurs personnages ou à leur benchmark. Aucun ajout de simulation économique des PNJ.

## 1. Correctifs confirmés

| Domaine | Défaut de la v0.3.40 | Comportement corrigé |
|---|---|---|
| Alcool : sevrage | La dépendance ne baissait plus après le seuil de manque (25). | La baisse continue pendant le manque après 24 h sans consommation. Décroissance nominale de dépendance de 2,5 points/jour et de tolérance de 2 points/jour si l'ivresse a suffisamment diminué. La phase aiguë du manque s'atténue et n'impose plus de malus de compétence après 14 jours. |
| Champignon fumé et poudre | Dépendances figées au-dessus de 35. | Sevrage concomitant à une décroissance de dépendance (3 points/jour), tolérance (1,5 point/jour) et envie progressive. Malus de manque bornés dans le temps. |
| Tolérance alcoolique | Variable accrue par la consommation mais sans effet. | L'ivresse ajoutée par un même verre ou une même rasade diminue avec la tolérance, jusqu'à 45 % d'atténuation. Cela ne diminue pas les doses ingérées ni les risques de dépendance. |
| Ivresse prolongée | Décroissance de 2 points d'ivresse/heure. | Décroissance de 6 points/heure : les pénalités ne durent plus artificiellement un jour ou davantage après quelques verres. |
| Poudre stimulante | Le bonus `fatigue: -11` n'était pas appliqué. | L'effet antifatigue est appliqué lors de la consommation, puis le contrecoup suit son cours. |
| Poudre achetée au dealer | Les jetons payés disparaissaient au lieu de rémunérer le fournisseur. | Paiement crédité à la bourse limitée du fournisseur, puis à la trésorerie de son réseau, selon le mécanisme clandestin existant. |
| Bouteilles entamées | Une bouteille à 9/10 redevenait 10/10 lorsqu'elle était rangée et reprise. | Les rasades de chaque exemplaire de whisky ou de rakia sont enregistrées séparément en stockage visible et caché, y compris après un changement de logement par le Conseil. Les bouteilles entamées demeurent non offrables. |
| Eau de mycélium | Stockage et retrait de plusieurs doses pouvaient mélanger qualité, contamination et provenance. | Lot de chaque flacon conservé et restauré au bon emplacement. Le retrait du flacon du milieu ne réattribue pas son lot au suivant. Les trois qualités affichées demeurent diluée, pure et concentrée. |
| Mineurs possédant de l'alcool | Le tirage `npc-carry` ne vérifiait pas l'âge. | Filtre des substances interdites à l'attribution initiale, purge des possessions interdites d'une ancienne sauvegarde lors de l'accès au profil, et garde lors d'un cadeau spontané au joueur. L'eau de mycélium porte explicitement le tag `drug`. |
| Cadeaux à un dépendant | Une bière bon marché était toujours un cadeau « excellent », même répétée. | La valeur d'un vrai cadeau entier reste intéressante mais la répétition rabaisse le score. Offrir de l'alcool à un dépendant, ou une drogue, ne déclenche plus de rumeur positive de générosité. |
| Trou noir avec bouteille du sac | Perte de jetons et de temps sans récit. | Résultat explicite et traduit de l'heure perdue et des jetons manquants. |
| Conseil : dates | Plusieurs textes attendaient `{date}` mais recevaient `{day}`. | Huit appels du Conseil envoient la date formatée attendue, dans les quatre langues. |
| Textes associés | Genre figé « bien fermé » au bar, mauvaise construction hongroise, rumeur masculine. | Formulations corrigées, neutres ou grammaticales dans les langues concernées. |
| Infobulles d'objet | Bouton d'information trop petit sur mobile. | Cible tactile augmentée à 44 px. |

## 2. Vérifications de cohérence

- **Cigarette au bar :** l'audit externe indiquait à tort que « Fumer sur place » ne prenait aucune minute. La fonction centrale `Survival.consumeSafely` avançait déjà le temps de 15 minutes. Un premier ajout dupliquait cette avance (30 minutes) ; un test de régression l'a détecté et la duplication a été supprimée. **Le coût final est bien 15 minutes**, sans changement de mécanique.
- **Logement et transferts :** une bouteille commencée conserve 9/10 à l'aller-retour ; une seconde bouteille intacte conserve 10/10 ; un changement de logement transfère les métadonnées ; la dose de mycélium diluée contaminée conserve son risque et sa source après transfert.
- **Economies narratives :** les PNJ ne produisent aucun objet réel à partir des cadeaux. Les objets donnés ne sont que des interactions sociales.
- **Catalogue :** aucun objet ajouté ni retiré ; les 83 références actives et les 3 qualités d'eau de mycélium sont maintenues.

## 3. Contrôles techniques

Les contrôles finaux comprennent :

- Analyse du manifeste JavaScript, syntaxe et ressources ;
- Contrôle complet de la parité et du rendu des traductions FR/EN/ES/HU ;
- Nouvelles reproductions automatisées des cas d'alcool, drogues, mineurs, cadeaux et transferts ;
- Toute la suite de tests Node par groupes ;
- Parcours Chromium du marché/bar, des alcools, des substances, de l'inventaire, des infobulles, des outils, de la survie et du Conseil ;
- Deux reconstructions Tweego avec comparaison SHA-256.

Les résultats chiffrés, les journaux et les limites de couverture sont consignés dans `RELEASE_QA_v0.3.41.md` et dans l'archive QA de la livraison.

## 4. Limites et suites

- Statut **CANDIDATE** jusqu'à une vérification avec de vraies anciennes sauvegardes et un appareil Android physique.
- L'équilibrage de long terme de l'alcool et du sevrage mérite observation pendant des parties humaines, même si les bugs structurels signalés sont corrigés.
- Les mécanismes et benchmarks des Living Stories ont été **volontairement laissés intacts** sur demande du créateur ; leur audit externe n'a pas été traité comme preuve suffisante pour une refonte.
- Les autres éléments d'audit sans lien direct (cooptation politique, parcours économique artiste, refonte du casino, etc.) ne sont pas couverts par ce correctif.
