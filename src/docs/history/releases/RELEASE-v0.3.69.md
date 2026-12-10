# SOUPIR: The Bastion - v0.3.69 CANDIDAT

Deuxieme iteration des interfaces pilotes Sac et Profil. Base exacte: archive source v0.3.68. Reference relue: SOUPIR_Gameplay_Lab_Interface.zip (Gameplay Lab v0.0.18), hud/game_hud.gd, notamment open_profile, open_inventory, _inventory_select et _inventory_health. On reprend la disposition du Lab et non son etat de demonstration.

## Profil
- Identite et parcours personnel (ancienne occupation, origine) dans le meme panneau.
- Description physique a droite, au-dessus des competences, puis statut et traits. Quatre panneaux comme dans le Lab; presentation compacte de la description physique sur ordinateur.
- Les six onglets, 32 competences, mentors, niveaux effectifs, pictogrammes et descriptions restent presents.
- Suppression du seul apercu redondant de la chronique dans le profil. Le bouton de chronique du menu principal et les entrees persistantes restent intacts.

## Sac
- Barre de capacite en haut, deux colonnes: possessions et examen a gauche, equipement autour de la silhouette et sante en dessous a droite. Le menu filtre la liste defilante independamment.
- Rations, portions de Ronde, gourdes, jetons et livres acquis/empruntes rejoignent les possessions; aucun panneau Supplies ou livres separe. Les compteurs de provisions ne deviennent pas des objets physiques; aucune double comptabilisation. Les jetons et les livres gardent leur regle de charge preexistante. Les recompenses non encore recuperees restent signalees separement.
- Une tuile sert uniquement a selectionner. Le panneau Examiner affiche le nom, les descriptions, les informations de qualite, charges, equipement, progression et echeances de lecture, selon l'objet. Un seul bouton d'action active est visible dans ce panneau; lorsqu'un objet offre plusieurs actions, un selecteur permet de choisir laquelle. Les actions existantes de lecture, consommation, equipement, retrait et objets narratifs sont conservees. Pas de nouvelle fonction generale de jet ou de soin.
- Aucun regroupement des bouteilles, fioles ou autres occurrences physiques: les indices restent individuels. En cas de redessin sur une liste physique identique, la selection peut rester active; si la liste change, elle est invalidee. Les fenetres de resultat existantes continuent de fonctionner et peuvent fermer le sac.
- Sept emplacements: quatre a gauche (visage, torse, bras, mains), trois a droite (dos, ceinture, outil). La selection d'un equipement renvoie a l'action de retrait dans le meme panneau. La sante est sous l'equipement, y compris sur mobile. Les quatre raccourcis mobiles donnent acces aux possessions, a l'examen, a l'equipement et a la sante.
- Memes dimensions de fenetre sur grand ecran, meme identite cuivre/noir. Les quatre langues sont conservees. Pas de modification des regles de jeu ni du format de sauvegarde.
