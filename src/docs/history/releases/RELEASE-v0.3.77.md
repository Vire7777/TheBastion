# SOUPIR: The Bastion — v0.3.77 CANDIDAT

## Objet et base
Finition des interfaces secondaires sur les sources originales v0.3.76 (2 132 fichiers). Conservation de la charte cuivre/charbon, des décors, des menus, des actions et des quatre fenêtres principales. Aucun changement de règle de jeu intentionnel.

## Modifications
- Résidence du parrain : suppression du conteneur surnuméraire qui faisait échapper les panneaux aux marges communes. Alignement de la colonne et des pictogrammes. Icônes spécifiques pour conversation, alliances, affaires, rang et réseau. Lien de sortie conservé.
- Casino : pictogrammes distincts pour cartes, dés, roulette, boissons et gestion. Les sections ajoutées par les extensions de gestion adoptent le même retrait que les panneaux principaux.
- Cultes : symboles distincts pour les quatre assemblées publiques, associés aux identifiants internes et non à des mots anglais. Icône de racines pour le culte caché, uniquement lorsqu'il est accessible selon les règles existantes.
- Quartier bas : harmonisation des cartes du bar, du restaurant, du prêteur, de la guérisseuse, du brocanteur, des matériaux clandestins et de l'atelier des artistes. Fonds plus opaques, titres, pictogrammes et espacements cohérents. Prix, disponibilités et callbacks conservés.
- Boutiques publiques : titres illustrés à partir des ressources déjà disponibles, cartes de marché, matériaux et services de forge harmonisées. Catalogue de la bibliothèque en cartes de livres, deux colonnes sur grand écran et une sur mobile.
- Dialogues : choix en pleine largeur, pictogrammes et distinction des tons amicaux, romantiques, hostiles, etc. Texte, ordre, conditions et actions conservés.
- Travail : panneaux de candidature et dossier professionnel, équipe, conditions, progression, compétences. Aucun changement aux salaires, aux conditions d'accès ou aux promotions.
- Treize nouveaux pictogrammes SVG intégrés en CSS ; aucune image ou ressource audio existante remplacée. Pas de nouvelle police.

## Contrôles sur la compilation finale
- Tweego 2.1.1 : compilation réussie ; 576 modules JS ; zéro erreur de syntaxe ou d'audit des routes événementielles. 68 licences audio documentées. 183 ressources déclarées, 182 référencées (ressource historique non utilisée).
- SHA-256 HTML : `21a0309881a7a96de23ab46e227114633d915eac70dbe3944bca501551cd496f`.
- SHA-256 JS : `98da45d830b4cbfdd20f51dffc9337c69a3cbe08191cc06c1ada658c81a0db17`.
- Node : 100/100 tests ciblés sur les lieux clandestins, casino, Conseil/chronique et districts concernés, sélectionnés parmi 2 921. Régression autonome du lien de sortie du parrain : réussie.
- Traductions : 53 048 valeurs / 13 262 clés, quatre langues, placeholders et rendu contrôlés. 148 clés narratives contrôlées.
- Chromium : cinq parcours nouveaux totalisant 78 vérifications (19 lieux/cultes, 8 bureaux/forge, 10 fenêtres, 40 combinaisons langues/tailles, 1 achat réel). Aucune exception JS signalée dans ces parcours. Contrôle des marges, débordements, pictogrammes, cartes et boutons ; captures du jeu compilé. Tailles 1648, 1280, 768, 390 px. Test de quatre cérémonies publiques et de huit boutons spécifiques de discussion/donation.
- Achat au bar par clic : 200 -> 198 jetons, une bouteille ajoutée, 15 minutes écoulées, résultat d'action présent. Dialogue du parrain ouvert par son bouton ; candidature professionnelle exercée sur un état de test.
- Régression Chromium v0.3.76 : 16 configurations des quatre fenêtres principales, 16 contrôles de carte, Conseil, trajet alternatif, recours et accès à la liste du tribut. Script repris à l'identique sauf numéro de version attendu, inclus dans les preuves QA.

## Limites
Les captures sont obtenues avec le moteur du jeu et ses véritables décors, dans une partie de test. L'accès aux lieux spéciaux et certains états (gestionnaire de casino, adhésion religieuse) sont préparés pour permettre leur inspection et ne représentent pas une progression naturellement jouée. Stockage navigateur émulé et sons neutralisés pour le test isolé ; Android natif et sauvegardes natives non certifiés. La suite intégrale des 2 921 tests et toutes les branches rares des interfaces n'ont pas été rejouées. Le statut reste CANDIDAT. Les changements ne visent que l'affichage.

## Livraison
Archive source au format habituel, uniquement `src/` (y compris les tests sources historiques). Ni build HTML/JS compilé, ni kit externe, ni dossier de captures dans cette archive. Les résultats, captures et journaux sont séparés dans l'archive QA.
