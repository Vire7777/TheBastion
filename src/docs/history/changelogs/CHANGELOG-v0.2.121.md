# SOUPIR: The Bastion — v0.2.121 (11 novembre 2026)

## Journal bêta ON par défaut, conservé dans les sauvegardes

- Nouveau `setup.BetaTelemetry`, intégré aux états persistants SugarCube sous `betaTelemetry`. Enregistrement **activé par défaut** pour les nouvelles parties et les sauvegardes v3 antérieures à cette fonction.
- L'interface ajoute **Journal bêta** au menu, avec statut, activation/désactivation et **Exporter le journal (.zip)**.
- Collecte sans réseau : choix cliqués, transitions entre passages, changements constatés après action (argent, besoins, grade, compétences, etc.), événements du monde connus du joueur, bilans quotidiens, erreurs JS nettoyées des chemins locaux.
- Le journal inclut les champs de contexte de carrière et état physique au jour le jour. Le fait de cliquer n'est **pas** assimilé à une réussite : tentatives et changements observés sont distincts.
- Stockage append-only en blocs zlib + base64 (`pako` déjà présent), aucune suppression ni plafonnement des anciennes actions. Un bloc non compressible est conservé en JSON sans perte.
- Le journal reste dans le **même état SugarCube que la partie**. `Config.saves.onSave` archive les actions pendantes avant de créer son cliché ; les sauvegardes manuelles, autosaves et exports natifs transportent donc les données. Recharger une ancienne sauvegarde rembobine également son journal de la même façon que les choix de jeu.
- Le bouton d'export produit un ZIP valide contenant `manifest.json`, `actions.json`, `daily.csv`, `daily.json`, `latest.json` et `README.txt`.
- Il n'existe aucun serveur d'analyse ni transfert automatique. Le joueur choisit s'il partage le ZIP. Les valeurs tapées dans des champs de texte ne sont pas collectées.
- Pas de changement des règles de gameplay, salaires, carrières, inventaires, combats, événements ou RNG.

## QA

- Validation architecture, manifeste, traductions et syntaxe : réussie, 559 modules.
- Tweego 2.1.1 : compilation intégrale réussie.
- 12 tests ciblés : compression sans perte, journal 100 jours, onSave/onLoad, compatibilité des anciens v3, bascule OFF/ON, maintien de l'état RNG, export ZIP.
- 26 tests ciblés + sauvegardes : tous réussis dans la sélection précédente (avant ajout de deux tests complémentaires).
- Chromium isolé : menu ouvert en session adulte, mode ON, sauvegarde d'un slot, retour au slot, poursuite du journal, export ZIP : réussis.
- Vérification indépendante de l'archive ZIP par `unzip -t` : 6 fichiers vérifiés.
- Suite générale de 2 679 tests : non certifiée (exécution répartie en shards interrompue par limite de temps). F5 sur une origine persistante et APK Android : à tester sur l'appareil cible.
