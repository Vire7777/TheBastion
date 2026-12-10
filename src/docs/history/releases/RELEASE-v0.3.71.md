# SOUPIR: The Bastion — v0.3.71 CANDIDAT

Base : archive source complète v0.3.70 CANDIDAT. Périmètre : présentation du journal et des personnes, simplification des raccourcis et attente du prologue à l'infirmerie.

## Journal et missions

- Fenêtre cuivre/charbon harmonisée avec le profil et l'inventaire, dimensions stables entre onglets, cartes lisibles, défilement interne des listes de missions.
- Onglets All, Interwoven lives, Incidents, Missions ; Clues demeure conditionnel à la découverte d'indices.
- Missions rassemble Active, Completed, Failed et Mission history. Les obligations conservent leurs identifiants, dates, progression, échéances et états ; les entrées historiques conservent leur texte et leur registre distinct. Le filtre général All conserve toutes les entrées de chronique.
- L'ancien point d'entrée `GameModal.openTasks()` ouvre désormais l'onglet Missions. Réparation des tâches d'anciennes parties conservée. Le bouton Tasks est retiré du menu latéral, sans suppression du moteur de tâches ni modification de son format de sauvegarde.
- Le carnet des personnes connues reste accessible dans Interwoven lives, avec pictogrammes et grille.

## People et logement

- Cartes de personnes réellement présentes : pictogramme, nom ou description visible, profession connue, état apparent, activité, relation, disponibilité et informations déjà autorisées par les règles du jeu.
- Recherche insensible à la casse et aux accents sur le nom/description affiché ; filtre de disponibilité et compteur. Cliquer sur une carte disponible ouvre la conversation existante. Les filtres ne modifient pas l'état de la partie.
- Suppression du seul raccourci Housing. Les commandes de logement dans la maison, les règles de logement et les données de sauvegarde sont conservées.

## Prologue

- Dans la phase d'attente de l'admission : Wait (30 min) uniquement. Sortie et raccourcis de déplacement masqués jusqu'à la fin de l'admission. Les choix nécessaires à l'examen et au logement restent accessibles à leurs étapes respectives.
- Les observations narratives de la file d'attente peuvent désormais survenir pendant une attente normale, avec l'ancienne probabilité d'observation et sans coût de temps supplémentaire. Pas de nouveau contenu narratif inventé. Après l'admission, retour aux commandes habituelles.

## Vérifications réellement exécutées

- Compilation Tweego/SugarCube : 576 modules JS, aucune erreur de syntaxe, de collision non approuvée, de clé de traduction dupliquée ou de route d'événement ; 183 ressources préparées, 182 référencées. SHA-256 HTML : `0bf888183b096b478759d315e877d89a131a6eff91e1fdd2cd755a9b1d4922fe`.
- Contrôle i18n : 13 257 clés, 53 028 valeurs, quatre langues ; placeholders et rendu contrôlés.
- Suite Node ciblée : 26 réussites, 0 échec, sur 2 921 tests disponibles (journal, indices, admission, logement et commits modaux).
- Nouveau parcours `browser-journal-371.mjs` : quatre langues confirmées par le code de langue actif, intégralité des tâches par état et des entrées historiques, conservation de l'état et du temps pendant le filtrage, dimensions stables, recherche/filtre People, conversation réelle, aucun débordement horizontal ou image brisée, largeurs 390/768/1280/1440, admission 4 x 30 min jusqu'à l'appel et sortie normale après admission. Aucune exception JS signalée dans ce parcours.
- Deux parcours Chromium historiques `chronicle324` et `tasks325` : réussis ; le second teste maintenant les onglets d'état séparés.
- Parcours sac/profil `browser-ui-pilot-370.mjs` : réussi sur le HTML v0.3.71, avec seule assertion de version ajustée dans la copie QA. Bouteilles/fioles distinctes, équipement, filtres, provisions, livres, compétences, défilements conservés.
- Captures : véritable rendu du moteur sous Chromium avec données de test contrôlées ; les obligations répétées des captures sont des fixtures, pas de nouvelles missions dans le jeu. Stockage navigateur émulé et fonds non nécessaires neutralisés dans le test. Aucune certification de la persistance native, d'Android natif ni de la suite intégrale.
- Contrôle historique `audit-corrections-v0360.mjs` : échec sur `r.narrative362.logs` quand le vieux test met volontairement `r.narrative362=null`. Le même échec a été reproduit sur les sources v0.3.70. Il est donc antérieur à cette refonte et n'a pas été corrigé ici. Les deux journaux figurent dans les preuves QA.

## Livraison

Sources complètes, format d'archive identique à la base (`src/`), sans build jouable. Aucun fichier de la base supprimé. Les ressources graphiques, les romans, les expéditions et les living stories sont inchangés. La modification du mode d'observation du prologue est volontaire ; aucune modification des règles de progression, des récompenses, des relations ou du logement.
