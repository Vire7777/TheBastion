# SOUPIR: The Bastion — v0.3.72 CANDIDAT

Base : archive source complète v0.3.71 CANDIDAT. Trois corrections de présentation, sans changement des règles ni du format de sauvegarde.

## Chronicle

- Réserver le même espace de barre de défilement dans chaque onglet, même si son contenu est vide. Stabiliser le cadre de fond sur la largeur de la fenêtre, en conservant la correction existante du viewport mobile.
- Missions ne propose plus que Active, Completed et Failed. L'ancien onglet Mission history présentait des notes de chronique (inscriptions, départs manqués, retours, autres récits) qui ne sont pas nécessairement des tâches. Ces notes sont toutes déjà accessibles dans All. Aucun reclassement arbitraire, aucune suppression des entrées ou des traductions historiques.
- Interwoven lives, Incidents, All et Clues (si découvert) restent accessibles. Les registres de tâches et de chronique, les échéances et la réparation des anciennes parties restent inchangés.

## People

- Une grille interne de lignes de hauteur égale, indépendante de la zone de défilement. La carte la plus haute détermine la hauteur commune des cartes visibles, y compris les rangées suivantes. Toutes les informations restent lisibles. Le statut de disponibilité est aligné en bas.
- Trois colonnes sur grand écran, deux sur tablette, une sur petit écran. Recherche, filtre et conversations existantes préservés.

## Validation

- Baseline v0.3.71 : variation mesurée de 15 px de la largeur intérieure du journal suivant la présence du défilement. Le déplacement extérieur exact du navigateur utilisateur n'a pas été reproduit dans cet environnement.
- Chromium v0.3.72 : parcours `browser-journal-372.mjs` réussi sur les quatre langues, quatre résolutions (390, 768, 1280, 1440 px), avec 16 séries de six changements d'onglet. Position, dimensions, largeur intérieure et barre d'onglets identiques dans chaque série. Contrôle supplémentaire du passage de All vide à Interwoven lives avec des résidents connus : réussi.
- People : douze résidents contrôlés, plusieurs rangées, tailles identiques à chaque résolution (écart de hauteur 0 px, largeur moins de 0,02 px d'arrondi). Aucun contenu de carte tronqué, aucun débordement horizontal. Recherche, filtres, conversation et confidentialité des noms vérifiés.
- Les trois états de tâche et toutes les notes de chronique sont préservés ; changement d'onglet sans mutation des registres ni avancement du temps. Le prologue attend toujours 120 minutes avant l'appel, puis autorise la sortie normale après admission.
- Tests Node ciblés : 19/19 (chronique, missions, indices, commits modaux). Contrôle des traductions : 53 028 valeurs, 13 257 clés et quatre langues. Compilation Tweego : 576 modules, succès ; SHA-256 HTML 3c094c9ca181b2d4925574258ac05dce3abc703a67a160016ab380a9d4e40162.
- Stockage Chromium émulé, aucun test Android natif ni suite générale complète sur cette révision. L'ancien échec de calibration des convois documenté en v0.3.71 n'a pas été corrigé ni rejoué.

Livraison : sources complètes, sans build jouable. Aucun asset, roman, living story ni moteur d'expédition modifié.
