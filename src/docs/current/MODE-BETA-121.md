# Mode bêta — guide pour les joueurs et l'équipe de test

## Dans le jeu

Le mode bêta est **ACTIVÉ automatiquement**. Le menu **Journal bêta** indique l'état, le nombre d'entrées et les jours enregistrés. Aucun compte ni connexion réseau n'est nécessaire.

- Jouez normalement. Le journal enregistre les choix effectués dans l'interface du jeu, certaines conséquences mesurables, les événements importants connus du personnage et un bilan quotidien.
- Utilisez le menu normal **Sauvegardes** pour créer une sauvegarde. **Le journal est déjà inclus dans cette sauvegarde**, y compris l'historique des jours précédents. Vous n'avez pas besoin d'exporter le journal chaque fois que vous sauvegardez.
- À la reprise, chargez la sauvegarde habituelle : le journal de cette branche de partie reprend automatiquement. Charger une sauvegarde plus ancienne restaure aussi son journal plus ancien ; les actions jouées après la date de cette sauvegarde n'y figurent plus.
- Quand vous souhaitez signaler une partie, ouvrez **Journal bêta → Exporter le journal (.zip)**. Transmettez ce ZIP à la personne qui organise la bêta. Vous pouvez joindre aussi la sauvegarde native de SugarCube si un bug doit être reproduit.
- Il est possible de désactiver le journal dans le même menu. Les entrées déjà enregistrées ne sont pas effacées. Un bouton séparé permet d'effacer le journal de la branche actuelle après confirmation ; cela ne modifie pas les anciennes sauvegardes déjà créées.
- **Depuis la v0.2.126, le journal n'est plus illimité :** au maximum 1 800 actions et 120 bilans journaliers sont conservés dans une sauvegarde. Les événements les plus anciens sont supprimés par blocs lorsque cette limite est franchie. La numérotation chronologique ne repart pas à zéro ; le manifeste ZIP indique combien d'entrées ont été abandonnées.
- Au démarrage de la partie, un avis informe le joueur du journal activé par défaut, des choix enregistrés et des limites. La désactivation est toujours disponible dans le menu.

## Contenu de l'export

- `actions.json` : séquence chronologique des choix, événements et résultats observables.
- `daily.csv` et `daily.json` : état par jour (argent, besoins, logement, métier, grade, compétences disponibles).
- `latest.json` : bilan de la dernière situation.
- `manifest.json` : version du jeu, identifiant local de campagne, taille du journal, période, nombre d'entrées et de jours supprimés du fait des limites.
- `README.txt` : format et limites.

## Confidentialité et limites

Tout reste **local** jusqu'à l'export manuel. Aucune donnée n'est envoyée automatiquement. Les champs tapés librement par le joueur ne sont pas recopiés dans le journal. Les libellés des choix et les données de partie peuvent toutefois contenir des noms de personnages fictifs, des **choix personnels ou intimes entre adultes** et des détails de scénario : vérifiez le contenu du ZIP avant de le transmettre. Partagez-le uniquement avec les personnes que vous choisissez. Les erreurs techniques nettoient les chemins locaux connus avant enregistrement.

L'enregistrement des clics, des changements observables et des événements ne prouve pas qu'une action a réussi, ni qu'il retrace toutes les opérations internes. Pour déboguer certains cas, la sauvegarde complète peut rester utile.

Le journal est attaché à la sauvegarde : un joueur qui efface tout son stockage local sans exporter de sauvegarde peut perdre à la fois sa partie et son journal. Vérifiez le fonctionnement de l'export/import natif sur les appareils Android de test.
