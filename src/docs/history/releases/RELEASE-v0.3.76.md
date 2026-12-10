# SOUPIR: The Bastion — v0.3.76 CANDIDAT

Base : archive source complète v0.3.75. Cette révision reste une refonte de présentation, sans changement voulu des règles du jeu.

## Fenêtres principales
- Inventory, Personal Record, Chronicle et People ont un cadre commun : largeur maximale de 1280 px et hauteur de 820 px, limitée à 90 % de la hauteur disponible (adaptation aux petits écrans).
- Position et dimensions identiques pour les quatre fenêtres sur un même écran. Les barres de défilement ne déplacent plus le cadre.
- Les possessions restent alignées sur Equipment + Health and care ; la zone Examine reste accessible en bas. Les défilements internes et les onglets existants sont préservés.

## Carte
- Titre, bordure de carte et navigation harmonisés avec les couleurs et pictogrammes de la v0.3.75.
- Les 13 boutons de destination présentent le pictogramme du quartier, son numéro sur la carte, son nom et la durée réelle du trajet. Le quartier actuel est clairement identifié.
- L'illustration et les coordonnées des zones cliquables sont conservées. Le cadre garde le rapport 3:2 existant, y compris sur mobile. La navigation textuelle reste disponible si l'image ne se charge pas.

## Listes
- Permanences du Conseil : un bouton ouvre les noms et dates des conseillers vivants dans une fenêtre standard. Aucun temps supplémentaire n'est consommé. Les mêmes noms publics deviennent connus comme auparavant.
- Avis publics : le plus récent reste visible ; lorsque plusieurs avis existent, un bouton permet de consulter tous les avis disponibles dans la limite déjà existante de six entrées. L'acquisition de connaissance publique reste identique.
- Liste des noms des Brûleurs : la demande et l'échéance restent affichées. Après la lecture initiale existante, un bouton ouvre les noms et les recours. La première lecture reste soumise à son coût d'origine de 15 minutes ; un recours consomme toujours 30 minutes. Pas de révélation anticipée.
- Les listes de décisions immédiates, les actions principales et les avertissements restent accessibles directement.

## Validation
- Compilation Tweego et validation statique de 576 modules JavaScript : réussies.
- 53 048 valeurs de traduction du registre principal : quatre langues, placeholders et rendu contrôlés.
- Node : 47/47 tests ciblés, 8/8 contrôles historiques du Conseil.
- Chromium : 16 séries de comparaison des quatre fenêtres, 16 contrôles de la carte, permanences et avis dans quatre langues, accès de secours à la carte, lecture conditionnelle de la Liste et recours réel de 30 minutes.
- Anciennes régressions Chromium du sac/profil et du journal/People : réussies (copies des scripts avec l'attente de version mise à jour).
- Suite intégrale de 2921 tests, sauvegardes natives après redémarrage et Android physique non certifiés.

Les romans, illustrations, sons, mécaniques des expéditions, living stories et données persistantes n'ont pas été remplacés.
