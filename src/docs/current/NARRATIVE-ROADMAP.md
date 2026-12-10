# SOUPIR: The Bastion - principes de developpement narratif

Cadre confirme avec l'auteur le 19 octobre 2026. Ce document fixe les choix de direction ; il ne decrit pas des fonctionnalites deja livrees.

## Priorite creatrice

Le Bastion doit devenir une societe qui reagit, se souvient et continue de vivre meme quand le personnage-joueur n'est pas present. La prochaine priorite apres les corrections techniques est de creer des histoires a consequences durables, liees aux systemes existants. Ne pas empiler des histoires isolees qui n'influencent que des jauges temporaires.

Conserver des evenements courts, des scenes ordinaires et des interludes heureux. Le monde reste rude et injuste : ne pas le transformer en aventure heroique ou morale, ni garantir un choix optimal. Mais laisser toujours de vraies marges de decision, des indices accessibles, et des situations qui produisent des resultats differents.

## Pour chaque nouvelle histoire longue

1. Plusieurs points d'entree credibles (lieu, emploi, relation, hasard, rumeur) et conditions visibles quand c'est raisonnable.
2. Un noyau de PNJ persistants, avec personnalites, besoins, relations, emplois, contraintes et memoire deja definis par le moteur.
3. Plusieurs embranchements fondes sur les actes, les competences, les loyautes et les ressources du joueur ; pas seulement un choix final.
4. Un delai entre acte et consequence : des retombees dans les jours ou semaines suivantes, qui peuvent rebondir vers d'autres districts/personnages.
5. Plusieurs conclusions viables, aucune necessairement parfaite ; eviter punition arbitraire et resolution obligatoire.
6. Des traces durables dans les systemes appropries (faits connus, metier, sanctions, reputation, temoins, dette, relations, logement, economie, rumeurs).
7. Une progression autonome possible en l'absence du joueur, dans la limite de la simulation et des horaires existants.
8. Des tests deterministes : invariants, branches principales, expiration, sauvegarde/rechargement et absence de recompenses exploitables en boucle.

## Familles de scenarios a explorer (propositions)

- Autorite et injustice : devenir cadre ou garde et devoir perpetrer une injustice comparable a celle subie a l'arrivee ; divers refus, compromis, denonciations, protections et represailles.
- Monde du travail : accidents, licenciement d'un collegue, salaire detourne, protection du contremaitre, concurrence et solidarite.
- Relations et cohabitation : confiance, soin, dettes personnelles, jalousie, vol, promesses, rupture, deuil et reconciliations plausibles.
- Besoins et pouvoir : penuries, marche noir, medicaments, rationnement, privileges, corruption et faveurs.
- Quetes d'enquete/temoins : un innocent condamne, une preuve volontairement tue, une intervention tardive, des mensonges motives.
- Vie quotidienne heureuse : repas, amities, petites routines qui deviennent vulnerables aux crises.

## Gardes-fous esthetiques et de rythme

- Cendre, Bourdon, plaques de mycelium coupees, patee d'insectes, croisements d'expeditions, Crocheuses, Rondes, Verriers, Igniferes et Mange-Douce : ils appartiennent au monde, pas a une simple liste de references a placer.
- Mange-Douce : creature de type blob qui endort puis digere, jamais une drogue. Verriers : organisme plante/animal/champignon. Igniferes : petits lezards.
- Le sexe peut etre un rapport de pouvoir ou une monnaie d'echange entre personnages adultes ; pas de contenu sexuel impliquant des mineurs. Les violences subies ont des consequences sociales, pas seulement des bonus/malus instantanes.
- La confiance personnelle peut augmenter ; la vulnerabilite institutionnelle de l'ancien arrivant ne doit pas automatiquement disparaitre.
- Les actions courantes (manger, dormir, travailler, se deplacer) restent a optimiser par le joueur : ne pas les automatiser a sa place.

## Developpements envisages, non commandes dans cette version

- Chronique personnelle : premiere version livree en la présente livraison avec un journal prive, des faits vus et les suites des histoires contextuelles. Le developpement reste a approfondir : memoriser aussi les consequences importantes hors moteur contextuel et faire rebondir davantage les histoires dans les conversations et la vie quotidienne.
- Foyer : reutiliser confort, intimite, colocataire, ameliorations et stockage pour conserver des habitudes, souvenirs, visites, absences et risques (vol, eviction, represailles). Eviter un systeme decoratif de plus.
- Audio : premiere integration realisee en v0.1.170 avec Bourdon, ambiances de quartiers, pluie/cendre, deux musiques et controles de volume. Toute extension future doit rester discrete et respecter le rythme de lecture.
- Exterieur : pas de chantier prevu actuellement. Eventuel add-on ou second jeu a discuter plus tard.
- Sauvegardes anciennes : durant le developpement, il n'est pas necessaire de supporter tous les anciens formats ; securisation de l'experience publique avant diffusion commerciale.
- Traductions : relecture linguistique iterative des quatre langues, avec verifications des termes canoniques et variables de remplacement.

## Livraisons

A chaque correction : incrementer la version de 0.0.1 ; livrer un ZIP contenant tout le dossier `src` ; annoncer explicitement la nouvelle base officielle, avec les tests reellement passes et les limites restantes. Le src doit contenir toutes les ressources declarees requises pour la construction du jeu. Les projets Android se mettent a jour apres compilation Tweego et synchronisation Capacitor.
