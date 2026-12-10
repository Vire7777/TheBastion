# SOUPIR: The Bastion — v0.2.122 (11 novembre 2026)

## Atelier des artistes — décor et dialogues unifiés

- Illustration de l'atelier remplacée par le nouveau visuel validé par l'auteur, sombre, délabré, sans artistes au premier plan. Le fichier garde le chemin de scène existant, le format 1672×941 du décor de forge et son affichage CSS commun (`background-size: cover`, centrage, voile et réglages de flou identiques aux autres lieux).
- La section redondante « Les habitués de l'atelier » a été entièrement supprimée de la page, ainsi que ses boutons de conversation, d'échange d'idées et de fabrication.
- Les trois artistes réguliers restent des PNJ persistants avec leur horaire ; ils figurent exclusivement dans le menu global « Personnes » lorsqu'ils sont physiquement présents à l'atelier. Le responsable figure lui aussi dans « Personnes » dans l'atelier ; il n'a plus de bouton « Parler au responsable » séparé sur cette page.
- Nouveau `ConversationProviders` `artist-studio-122` : lorsqu'on parle à un artiste précis présent dans le lieu et que **son métier a été révélé** par le système ordinaire d'identité professionnelle, le dialogue propose « Échanger des idées » et « Proposer une œuvre commune ».
- L'action est liée à l'identifiant du PNJ ; le moteur de création refuse l'œuvre si sa profession reste inconnue, si le personnage est absent, si la confiance est insuffisante, si la limite quotidienne est atteinte, si les matériaux/outils ou jetons manquent, ou si trop d'œuvres sont déjà en cours. Aucun raccourci de fabrication en dehors de l'atelier collectif.
- La création commune reste celle de la v0.2.117 : 240 minutes, frais et matériaux réels, et partage 70/30 des recettes nettes. En fin de service, la réponse reste visible si l'horaire du partenaire a changé pendant l'action.
- Traductions de toutes les nouvelles options et réponses FR/EN/ES/HU. Aucun changement aux salaires, à la demande artistique, aux autres métiers ou au journal bêta v0.2.121.

## Qualité

- Tests de régression ciblés sur l'ancien comportement et le nouveau dialogue.
- Compilation complète Tweego, tests de syntaxe/manifest, intégrité des ZIP ; limites des tests documentées dans le rapport de livraison.
