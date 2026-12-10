# SOUPIR: The Bastion — v0.1.240 — Des vies qui répondent

**Base entrante :** archive `src` intégrale v0.1.239. **Nouvelle référence proposée :** archive `src` intégrale v0.1.240. Incrément +0.0.1 déclaré exclusivement dans `src/version.json`. **Format de sauvegarde : v3, inchangé** ; état additif `npcLivedReactions240`.

## Intention

Après la v239, les suites des habitants deviennent plus audibles, mais leurs voix risquent de rester interchangeables. La v240 relie des paroles personnelles au **rôle réel du PNJ, aux gestes effectivement accomplis par le joueur, à son tempérament et aux affaires de son passé**. Elle n'ajoute pas de passé imaginaire, ne transforme pas une rumeur en preuve et ne promet pas la reconnaissance pour chaque bonne action.

## Changements intégrés

1. **Mémoire des interventions du joueur.** Les choix réellement exécutés dans `NarrativeOpportunities` (aider, rembourser une dette, rapprocher deux personnes, porter plainte, confronter, marchander ou se taire) peuvent créer des souvenirs chez les **seuls protagonistes directement concernés**. Une offre non acceptée ne crée aucune mémoire. Chaque entrée est rattachée à l'identifiant de l'acte du registre.
2. **Points de vue en conflit.** La personne aidée et son supérieur ne peuvent pas exprimer mécaniquement le même souvenir. Une aide peut produire de la gratitude prudente, de la méfiance, de la honte, ou au contraire une rancune contre une ingérence, suivant les rôles et le tempérament. Les sanctions du Conseil ne sont pas considérées comme nécessairement justes.
3. **Secrets et limites des témoignages.** Une transaction secrète ne crée pas de témoin omniscient. Le salarié visé n'apprend pas automatiquement un marchandage avec son supérieur. Les plaintes rejetées ne sont pas transformées en sanctions ou en témoignages inventés.
4. **Paroles différées et vérifiables.** Un participant peut évoquer une décision lors d'une rencontre ultérieure, avec son jour et ses détails réels. Le moteur limite ces confidences pour éviter un débit artificiel (au maximum trois par jour, intervalle entre deux confessions d'un même PNJ). Une confidence préparée mais jamais affichée reste inconnue ; seules les paroles réellement rendues sont consignées dans la chronique, comme *témoignage*, pas comme vérité.
5. **Souvenirs personnels des gestes ordinaires.** Des entrées préexistantes de mémoire des PNJ (cadeau, humiliation, intimidation, refus, vol) peuvent produire des réactions ultérieures. **Pour les enfants**, seules des familles non sexuelles strictement autorisées sont utilisées ; pas de voix d'adulte recyclée pour eux.
6. **Biographies moins uniformes.** Les témoignages spontanés v239 peuvent recevoir une brève réflexion adaptée à la vraie nature de l'événement : ration/vol, hiérarchie/paie, soins/sevrage, dette ou survie. Le tempérament compte ; un angle familial ne s'applique qu'à un PNJ doté de liens familiaux pertinents. Les répliques utilisent les éléments quotidiens des romans : pâtée d'insectes, plaques de mycélium, infirmerie, Bourdon, Rondes et peur des Crocheuses. Aucune réplique ne crée un événement historique qui n'aurait pas eu lieu.
7. **Variété éditoriale supplémentaire.** Variantes écrites et localisées dans les quatre langues (FR/EN/ES/HU), notamment sur l'entraide et les cinq familles de biographies, pour limiter le retour du même refrain.
8. **Compatibilité et canon.** Modules précédents conservés, nouvelle couche dans le manifeste et état additif compatible avec les sauvegardes v3. Rien ne change concernant le statut de la Mange-Douce (prédateur vivant, **pas une drogue**), des Verriers (hybrides plante/animal/champignon), des Ignifères (petits lézards), ni concernant l'incertitude sur Matej et le sort de Jure. Aucun contenu sexuel impliquant des enfants n'est introduit. La Liste des Brûleurs n'est **pas** implémentée dans cette version.

## Fichiers clés

- `javascript/50-npc/53k-npc-lived-reactions-240.js` : nouveau système de souvenirs, témoignages, biographies et textes multilingues.
- `javascript/50-npc/57-narrative-opportunities.js` : consignation des décisions exécutées et réplique personnalisée d'une aide passée.
- `javascript/50-npc/53j-npc-story-voices-239.js` : évite que deux couches narratives parlent en même temps.
- `javascript/40-world/11-world-conversation-ui.js` : observation au **véritable point d'insertion** du texte dans la fenêtre.
- `build/javascript-manifest.json` : 358e module et ses dépendances.
- `tests/suites/lived-reactions-240.test.mjs`, `tests/run-tests.mjs` : 13 scénarios supplémentaires, y compris un parcours avec le vrai code de rendu en environnement Node et la sauvegarde/reprise.
- `tests/browser-smoke-isolated.mjs` : correction de la cadence d'un ancien scénario automatisé qui tentait de créditer un portefeuille déjà plein puis cliquait pendant la protection anti-double-clic.
- `version.json` : `0.1.240`.

## Vérifications effectivement réalisées

- **Validation** : `node src/build/validate-javascript.mjs` ; **358 modules**, 57 assets, 0 erreur de syntaxe, aucune clé de traduction dupliquée — **réussite**.
- **Tests spécifiques v240** : **13/13 réussis**, dont confidentialité des décisions, rôles de la victime et du supérieur, réactions non sexuelles des enfants, idempotence après rechargement et confirmation de la parole lors de son affichage dans le rendu Node.
- **Régression Node totale finale** : **1 063/1 063 tests réussis**, en huit lots distincts (7 × 133 + 132), statut de sortie 0 pour chacun, sur les fichiers définitifs.
- **Compilation complète Tweego 2.1.1** : **réussie** après les modifications, HTML autonome produit en dehors du `src` livré ; 57 ressources intégrées.
- **Chromium, smoke test avec jeu compilé injecté** : accès à la bibliothèque, lecture de chapitre et traductions de quartiers constatés. **Le parcours ne passe pas entièrement** : ancien scénario de test `v220 detached DOM modal action` échoue dans une séquence de clics programmatiques, avec zéro commit observé. Cette limite n'est pas présentée comme un succès navigateur complet.
- **Chromium sur origine HTTP / sauvegarde persistante réelle** : **non validé** dans cet environnement (accès `127.0.0.1` bloqué). Aucun test F5 réel sur une partie complète n'est revendiqué.
- **45 jours joués en navigateur avec profil nouvel arrivant** et **mesure des biographies sur quatre mondes** : **non réalisés**. Les nouveaux tests vérifient des mécanismes, pas les seuils narratifs réels à la manette.

## Suite

La **Liste des Brûleurs reste en attente**. Les conditions convenues sont : au moins six témoignages datés, le premier avant le jour 14 ; deux chaînes causales entendues en entier ; une suite de sanction entendue sur 45 jours réellement joués en navigateur ; et au moins trois destins notés 3/3 en mémorabilité sur quatre mondes. Avant son développement, vérifier ces résultats sur une vraie partie et revoir tout élément qui ferait agir le système narratif pour punir artificiellement l'attachement du joueur.
