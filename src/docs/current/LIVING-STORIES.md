# Vies entremêlées — SOUPIR: The Bastion

Cette version ajoute 50 histoires : 17 de relations et dépendances, 17 de pouvoir et corruption, 16 de vie communautaire. Elles comprennent 119 scènes, 305 choix et 906 entrées narratives dans chacune des quatre langues (français, anglais, espagnol, hongrois), plus sept entrées d'interface par langue. Ce sont de nouvelles histoires ; le contenu antérieur reste en place.

## Rythme et tirage

Le système utilise le pool ContextEvents existant. Trois entrées de poids 8 distribuent les trois familles, plutôt que cinquante entrées susceptibles d'écraser les anciens événements. La probabilité générale des rencontres n'a pas été augmentée.

Une suite devient éligible après le choix précédent et un délai de un à trois jours de jeu, sauf délai particulier déclaré. Le temps consacré à l'action est ajouté avant ce délai ; tout respecte la grille de quinze minutes. Une suite éligible n'est jamais lancée automatiquement. Elle doit encore être tirée, au bon endroit, avec les personnes nécessaires présentes et disponibles. Au sein d'une famille, une continuation a un poids de 3 et une ouverture de 1 : cela favorise légèrement les fils engagés sans en garantir la suite.

Six histoires peuvent être actives simultanément. Cette limite empêche l'accumulation illisible des ouvertures, mais ne bloque pas leurs continuations. Une histoire achevée ou interrompue ne recommence pas. Les rencontres antérieures au présent ajout continuent d'utiliser leurs propres règles.

## Personnes, mémoire et conséquences

Les rôles a, b et c sont attribués à des adultes existants, selon leurs professions et les contraintes de la scène. Les identifiants sont conservés pendant tout le fil. Aucun adulte de remplacement n'est inventé quand une personne manque. L'absence temporaire retarde la suite ; la mort d'une personne impliquée interrompt le fil. Une profession rare absente de la population peut empêcher une histoire de démarrer dans une partie : c'est volontaire.

Les modifications de confiance, affinité, respect, peur et ressentiment passent par les services sociaux du jeu. Les décisions uniques d'une histoire ne sont pas soumises aux plafonds des conversations répétables. Les goûts du témoin — compassion, opportunisme, honnêteté, loyauté, domination, courage — peuvent renforcer ou contrarier les avantages personnels qu'il retire de la décision. La profession ne détermine pas une morale : un commerce clandestin n'est pas un diagnostic de personnalité.

Le système enregistre qui connaît chaque décision. Les actes explicitement inaperçus ont une liste de témoins vide. Une aide anonyme ne produit donc pas une gratitude surnaturelle ; un vol caché n'est pas immédiatement connu de sa victime. Les effets personnels explicitement indiqués pour une personne absente correspondent aux contacts ou transmissions décrits par la scène. Un rappel discret des faits partagés rejoint les conversations avec les personnes effectivement concernées.

Selon les histoires, des choix affectent réellement les jetons, les besoins, les services rendus, la réputation d'un quartier, l'espoir collectif et l'approvisionnement. Les influences économiques expirent après la durée prévue : elles ne créent pas une pénurie permanente. Les objets propres à une intrigue (carnet confié, manteau prêté, récipient détourné) restent des éléments du fil narratif ; cette version n'ajoute pas cinquante objets échangeables au catalogue d'inventaire.

Il n'y a pas de jauge morale supplémentaire. Les effets publics sont déclarés explicitement, pas déduits automatiquement d'un choix « bon » ou « mauvais ».

## État persistant et sécurité des choix

Chaque fil est stocké dans `ContextEvents.threads["living:" + storyId]` : rôles, étape, drapeaux, délai, historique, issue et identifiant du choix ouvert. Aucun personnage mutable n'est conservé dans un cache JavaScript en dehors de l'état sauvegardé.

Un verrou d'instance est consommé avant les effets. Le même clic ne peut pas payer, récompenser ou clore une scène deux fois. Un bouton trop coûteux est désactivé et la vérification est répétée au moment du choix. Chaque scène possède une option sans dépense obligatoire. Un verrou devenu orphelin est libéré pour que le fil puisse revenir dans le pool.

Les noms et textes passent par `textContent`, sans interpréter les noms comme du HTML ou des macros. Les variantes de genre utilisent des mots ou phrases entiers, par exemple `[[player|Assis|Assise]]` ou `[[b|sorti|sortie]]`. Le genre du protagoniste et celui de chaque rôle sont indépendants ; on ne fabrique pas de terminaisons « (e) ».

## Écriture et canon

Les trois familles alternent compromissions, soins intéressés ou sincères, réparations imparfaites, peur, humiliations, disputes matérielles et moments ordinaires. Les références au monde accompagnent les gestes : pâtée d'insectes, larges plaques de mycélium, Bourdon, retours d'expédition, Rondes et Crocheuses. Les histoires de Verrier, d'Ignifère et de panique autour d'une Mange-Douce conservent les distinctions du canon. La Mange-Douce n'est jamais un nom de drogue.

Cette mise à jour reste à l'intérieur du Bastion. Elle n'ajoute ni exploration extérieure, ni automatisation des tâches, ni révision de compatibilité des anciennes sauvegardes. Les images, sons et mécaniques météorologiques de la v0.1.171 sont conservés.

## Modifier les textes

Les onze fichiers UTF-8 `build/narratives/*.txt` sont la source éditoriale. Les blocs `STORY`, `SCENE` et `CHOICE` portent la configuration JSON. `TITLE`, `NAME`, `TEXT`, `LABEL` et `RESULT` contiennent quatre colonnes dans l'ordre FR, EN, ES, HU, séparées par ` || `. `\n\n` sépare deux paragraphes. `VARIANT` remplace le texte d'une scène selon un choix antérieur.

Les clés stables, le catalogue et les fichiers JavaScript sont produits par :

```text
node src/build/build-living-stories.mjs
```

La construction JavaScript standard relance aussi ce compilateur avec le manifeste par défaut :

```text
node src/build/build-javascript.mjs
```

Le compilateur refuse les traductions manquantes, variables divergentes, cycles, scènes inaccessibles, sorties inexistantes, rôles inconnus, effets inconnus et durées hors grille. Les fichiers générés sont inclus dans le ZIP : le projet reste immédiatement reconstructible.

## Vérifications reproductibles

```text
node src/tests/run-tests.mjs
```

Les tests nouveaux vérifient tous les nœuds et tous les choix, parcourent les branches en respectant leurs drapeaux, contrôlent les délais, les rôles adultes distincts, la disponibilité, les coûts, les réactions, le tirage selon la graine et la conservation de l'état. Ils comprennent un parcours structurel exhaustif ; ce n'est pas l'équivalent d'une campagne humaine de plusieurs semaines.

Pour ne lancer que ces vérifications, définir `TEST_FILTER=living stories` dans l'environnement avant d'exécuter le testeur. Le testeur accepte aussi `TEST_SHARD_COUNT` et `TEST_SHARD_INDEX` pour répartir la suite.

`tests/archive/browser/browser-living-stories.mjs` (archivé, non maintenu) pouvait vérifier un HTML compilé dans Chromium : premier argument = chemin du HTML, deuxième = dossier de résultats. `CHROMIUM_BIN` permet de choisir l'exécutable. Le mode `--isolated` charge le document local dans une page vierge, intègre les ressources à la copie de contrôle et remplace uniquement le stockage par une simulation en mémoire. Il sert aux environnements où les URL locales sont bloquées ; il ne valide pas les sauvegardes natives ou Android.

Le catalogue `docs/current/CATALOGUE-HISTOIRES.md` détaille les cinquante ajouts. Il est destiné au développement et révèle leurs sujets, pas à être affiché comme une liste de quêtes au joueur.
