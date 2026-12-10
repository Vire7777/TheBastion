# SOUPIR: The Bastion v0.3.49 — prototypes d'expéditions (CANDIDATE)

**Base :** source intégrale v0.3.48 CANDIDATE, préservée. **Nature :** prototype jouable et indépendant du jeu normal.

## Accès

Un bouton **TEST**, dans le menu SugarCube à gauche, immédiatement **au-dessus de SAUVEGARDES**, ouvre le laboratoire des expéditions. Le laboratoire est masqué tant que la confirmation d'âge n'est pas achevée. Il contient huit types de missions : récolte des Rondes, fouille des ruines, chasse extérieure, reconnaissance, caravane marchande, ravitaillement, convoi d'aide et convoi des Brûleurs.

Chaque lancement tire une difficulté au hasard parmi facile, normale, difficile et extrême. Le nombre d'aléas générés est de 2–3, 3–5, 5–7 ou 7–9 respectivement, avec des seuils de compétences et des probabilités de conséquence croissants.

## Deux modes

- **Exploration à pied :** carte axialement régulière de 37 hexagones parfaitement jointifs, brouillard de guerre, six directions, point de départ / camion fixe, événements sur les cases inconnues, butin, stress et temps simulé. Le joueur doit revenir physiquement à la case du camion. Équipe fictive de six, états valide / blessé grave / laissé sur place / mis en sécurité / mort ; un blessé exige un porteur valide. Les blessés peuvent être déposés au camion puis récupérés en plusieurs voyages. Échec si aucun objectif récupéré ; sortie possible avec pertes humaines.
- **Convoi :** camion dessiné en SVG original, décor CSS à trois couches en parallaxe, progression des aléas sur trajet aller, livraison / objectif à destination, puis trajet retour. Demi-tour avant livraison = échec ; événement après livraison et pertes éventuelles. Les anims s'arrêtent en cas de préférence « mouvements réduits ».

## Récit / compétences

Choix narratifs sans condition ou débloqués par les compétences effectives du personnage. Les options indisponibles sont invisibles **par défaut**, et non grises : le joueur n'apprend aucune information sur une occasion qu'il n'a pas reconnue. Un nouveau paramètre SugarCube persistant « Afficher les choix même si non accessibles » (désactivé par défaut) autorise leur affichage grisé, avec les compétences et seuils nécessaires. Texte de scène commun ; les informations se révèlent après un choix.

## Isolation et limites

La simulation reste en mémoire JS éphémère, hors des sauvegardes SugarCube ; elle ne modifie ni PNJ réels, ni besoins vitaux, ni jetons, ni stocks, ni horloge, ni état de campagne. Les réglages utilisateur conservent toutefois leur comportement normal via SugarCube Settings. Le prototype utilise des noms de compagnons génériques, sans lien avec la population. Aucune récompense réelle n'est versée. Fermer TEST abandonne cette simulation. Les expéditions du jeu principal ne sont pas remplacées.

**Les rencontres sont une première bibliothèque de scénarios et conséquences pour les essais, pas encore la refonte littéraire complète.** Pas de sauvegarde persistante au milieu du mini-jeu, ni test sur Android physique ; à conserver en statut CANDIDATE.

## Vérification

Compilation Tweego commercial, audit de sources (571 modules / 103 assets), contrôle du canon de traduction (52 856 chaînes de base), tests de scénarios Chromium : 8 missions, 4 difficultés, jointure hexagonale, parcours mobile, options natives, retour camion avec deux blessés, aller-livraison-retour, demi-tour, absence de mutation de `State.variables`, animations CSS, 0 exception JavaScript. Tests ciblés préexistants des expéditions / du P1 (16/16). Régressions Chromium menu (11 fenêtres), fermeture cour, compétences multilingues, couleur des choix, survie v348, flou par défaut v344 : PASS.

**La suite Node intégrale (2 921 tests) n'a PAS été achevée pour cette version** : tentative sur quatre shards interrompue par limite d'exécution. Ne pas présenter la v0.3.49 comme version officielle.
