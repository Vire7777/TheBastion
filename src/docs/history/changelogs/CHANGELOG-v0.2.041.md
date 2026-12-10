# SOUPIR: The Bastion — v0.2.041

Base de développement : **v0.2.040**. Pas de changement du format de sauvegarde (v3), pas de second moteur d'événements, pas de nouvelle population hors champ.

## Dix histoires privées désormais jouées par les habitants

Le module `javascript/50-npc/69-private-lives-041.js` compose dix familles de situations à partir de deux résidents réellement présents et reliés : rapprochement amoureux **entre adultes uniquement**, fidélité amicale, ambition artisanale, vocation d'un adolescent confrontée à une attente familiale, souvenirs contradictoires du passé, leçons clandestines, farce entre voisins, vanité professionnelle, rivalité d'interprétation du Bourdon, regrets et seconde chance. Il ne s'agit pas d'un simple registre d'intentions : chaque histoire peut connaître **trois moments** (apparition, évolution, conclusion), avec des journées distinctes et des bifurcations, même si le joueur ignore son existence.

Les faits et leurs liens d'origine sont enregistrés dans **EventLedger** ; les personnages concernés acquièrent des souvenirs et leurs relations évoluent dans **SocialFabric021**. Les départs ou décès interrompent une histoire sans fabriquer de faux témoignages. Le joueur peut entendre les épisodes dans une **conversation effectivement affichée** et donner un conseil, lorsque c'est pertinent, après avoir entendu le premier récit. Le conseil influence la résolution sans en garantir l'issue. Aucune information confidentielle n'est attribuée au joueur par le seul passage du temps. Un état limité évite les épisodes sans borne. Textes spécifiques en FR/EN/HU/ES.

## Suites réelles des neuf rassemblements publics v0.2.040

`javascript/40-world/44-public-afterlife-041.js` rattache à un rassemblement réellement terminé **deux suites espacées de plusieurs journées**. Les participants sont extraits de la foule initiale, sans figurants fictifs. Chaque genre possède ses propres suites et issues : troupe qui se reforme ou se défait, fête renouvelée ou interrompue, revanche des insectes, pétition qui se rassemble ou se divise, réparation discutée, carte complétée ou contestée, surveillance du Voilard, divergence entre croyants, peur ou échange après le silence du Bourdon.

Les deux personnes affectées conservent des souvenirs et changements relationnels. Certaines suites sont publiées dans la Gazette, sans transfert de connaissance avant l'affichage réel de l'article ; toutes sont accessibles à une conversation adaptée avec un véritable protagoniste. Aucun résultat du Conseil, nouveau trajet d'expédition, animal capturé ni état de bâtiment modifié n'est inventé par cette extension.

## Bestiaire Haven v0.0.160 conservé et indexé

`javascript/10-core/07-haven-ecology-041.js` enregistre dans `setup.Canon` **neuf** organismes/dangers/ressources documentés par le jeu Godot Haven complet : Vipère de suie, Criquets aux ailes dentelées, Fleurs de verre, Frelons-fumée, Tisseurs gris, Mange-Fer, Cendriers, Poche-Noire et Broutemousse. **Cendriers** seulement est attesté dans les romans parmi ces neuf ; les autres sont des créations propres à Haven. Le dossier autonome `reference/haven/bestiary-v0.0.160/` contient registre JSON, code Godot attestant chaque entrée et trois illustrations. Ne pas confondre Fleurs de verre et Verriers. Les ressources décrites par Haven ne deviennent **pas automatiquement des créatures ou objets récoltables** dans The Bastion : cette version intègre les références, pas un nouveau système de chasse.

## Tests et limites

- **1647/1647 tests Node**, 69 lots, zéro échec ; 15 tests spécialisés v041 ; simulation de cent jours des histoires privées ; neuf catégories d'après-rassemblement.
- Compilation Tweego SugarCube 2.30 : **395 modules JavaScript**, **98 ressources déclarées**, droits audio preflight développement passés ; version lue exclusivement dans `src/version.json`.
- Chromium navigateur isolé : smoke général sur le HTML final, clic réel d'une confidence et clic réel d'une suite de spectacle ; le test général des rassemblements v040 a aussi passé avant les derniers ajustements uniquement rédactionnels.
- Pas de revalidation de sauvegarde F5 sur vrai serveur HTTP ni d'Android/WebView dans ce jalon. La prise en compte du bestiaire n'ajoute pas de nouveaux événements de rencontre ou d'expédition.
- Les histoires possèdent aujourd'hui dix arcs simples à trois étapes : il reste de la place pour davantage de variation de scènes, de conséquences sociales, de dépendance aux métiers et de chroniques à plus de cent jours.
