# SOUPIR: The Bastion — v0.2.135 (12 novembre 2026)

Base: v0.2.134. Toutes les sources et ressources conservées.

## Sauvegardes
- Double journal d'intention de suppression : localStorage + enregistrement IndexedDB indépendant de la copie de secours.
- Le clic natif de suppression est différé jusqu'à la validation de l'intention persistante. Après un redémarrage, une ancienne sauvegarde revenue est supprimée à nouveau si son empreinte ou son identité correspond précisément à l'ancien emplacement.
- Un emplacement volontairement réutilisé avec une nouvelle sauvegarde est préservé.
- Tests Node de rollback simulé ; **non validé par fermeture forcée dans un navigateur physique Android**.

## Vies des habitants
- Un parent ou responsable adulte peut garder un souvenir non romantique de l'enlèvement d'un enfant réellement lié à lui ; jamais assimilé à un décès confirmé.
- Certaines réactions à la disparition d'un proche deviennent spontanées pendant des conversations ordinaires, seulement à partir d'événements réellement consignés.
- Délai de répétition des souvenirs Living Stories rallongé ; préservation des références mémorielles anciennes.
- Les enchaînements de romance après chantage ou les répétitions internes à toutes les scènes ne sont pas tous résolus.

## Politique
- Aucun équilibrage politique supplémentaire cette version : vérification autonome de 5 mondes × 100 jours et un monde × 300 jours, avec vacance de siège réelle mais déclenchée par le test à J50. Six remplacements réussis et sept sièges maintenus à l'issue.
- La fréquence des vacances naturelles et l'élection du joueur à la présidence nécessitent encore une campagne dédiée ; ne pas considérer ce point comme entièrement soldé.

## Interface et textes
- Motifs lisibles sous les boutons désactivés via DistrictUI et attribut aria-describedby, au lieu de seulement `title` invisible au toucher.
- Précisions localisées dans les quatre langues sur l'insuffisance de jetons et l'achat quotidien de boisson au casino.
- Montants et quelques pluriels français corrigés, dont prix de logement et `0,60 jeton`.
- Relecture complète des quatre langues non terminée ; les textes anciens restent à auditer.

## Conservation du canon
- Carte v133, quatre fouilles sans quota, économie de l'art v134, pègre, Conseil et personnage maintenus.
- Maintien du changelog et des tests ciblés dans les sources.
