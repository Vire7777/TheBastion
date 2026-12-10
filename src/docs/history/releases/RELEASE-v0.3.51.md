# SOUPIR: The Bastion v0.3.51 CANDIDATE — expéditions TEST V2

**Origine exclusive :** sources intégrales v0.3.50 CANDIDATE, archive initiale SHA-256 `2e00d8b8f89fa2ac87d866fc8b093b54c605fd0fd57aa3ae36f5106bc5b6aa81`. Le ZIP initial est intact.

## Statut : prototype expérimental isolé

Le bouton **TEST** demeure au-dessus de Sauvegardes dans le menu latéral et propose huit types de missions. Cette version **n'active pas** les deux mini-jeux dans le calendrier officiel des expéditions. Leurs compagnons sont fictifs et leurs jetons, matériaux, blessures, besoins, heures et conséquences ne sont pas appliqués à la véritable campagne. **La progression d'un essai TEST n'est pas sauvegardée entre les chargements de page.** Aucun module des véritables expéditions ou du moteur narratif officiel n'a été modifié.

## Exploration à pied : seconde génération

- **25–45 hexagones jointifs**, carte irrégulière déterministe à partir de la graine de la mission, disposition en une à trois zones, avec de véritables goulots d'étranglement, courbes, impasses et silhouettes non uniformes. Tirage aléatoire du niveau facile, normal, difficile, extrême à chaque départ.
- **Difficulté :** elle influence taille, fréquence de zones à risque, danger moyen et étranglements ; ce n'est **plus un quota d'événements** pour les récoltes et fouilles. Une mission facile peut exceptionnellement présenter un danger sérieux.
- **Camion déplacé aléatoirement** sur n'importe quelle case, marqué par une icône. Revenir physiquement à cet hexagone reste nécessaire pour terminer normalement la mission. Les blessés graves doivent être portés (un porteur valide par blessé), déposés au camion ou laissés en attente pour retour de secours ; conditions de sortie appliquées.
- **Seule Orientation (`navigation`)** fait apparaître les contours des cases inconnues, rayon de 1 à 5 selon le niveau, sans dévoiler leur contenu. Les lieux déjà découverts restent repérés par icônes. Les autres compétences interviennent dans les choix narratifs, invisibles lorsqu'inaccessibles sauf option persistante d'affichage des choix verrouillés.
- **15 entrées du bestiaire vérifié**, y compris les créatures inoffensives ou simplement contemplatives (Verriers, Voilards), les menaces (Crocheuses, Mange-Douce, Ignifères, Cendriers...), les espèces recensées dans Haven et les ressources (Poche-Noire, Broutemousse). **Terrains séparés :** clairière, forêt clairsemée/dense/épaisse, boue de cendre, plaine brûlée, sol instable, collines, rivière, lac, ruines. La distribution tient compte des habitats et du type de mission.
- **Une scène principale par case à la première visite**, puis une revisite adaptée (souvent sans nouvel incident, parfois traces ou tension résiduelle) ; l'état des cases et des compagnons reste en mémoire pendant l'essai.
- **Rondes et autres ressources : une seule tentative de collecte par case et par expédition**, y compris en cas de mauvais résultat. Les revisites ne génèrent jamais de butin infini ; un gisement intact peut être tenté plus tard.
- **Scènes distinctes selon lieu/espèce** en français et anglais. Des détails spécifiques apparaissent seulement **après** le choix d'étude/observation débloqué. L'espagnol et le hongrois possèdent un récit générique localisé mais pas encore toutes les variations littéraires de la V2.
- Conséquences simulées : temps, stress, portage, morts, matériels métalliques abîmés par le Mange-Fer et provisions affectées par les criquets ; sans incidence sur la campagne officielle.

## Convoi : six décors en parallaxe

- **Forêt clairsemée, dense, extrêmement dense, ville en ruine, montagnes, lac** : six visuels générés avec OpenAI, recadrés sur leurs décors et raccordés pour former des bandes horizontales répétables, en WebP sous `assets/backgrounds/convoy/`.
- Le **véhicule SVG reste indépendant** du paysage. La route possède son propre motif répété, plus rapide que le décor, de manière à ne pas disparaître durant le défilement. Trois couches visuelles évoluent à vitesses différentes ; mouvement désactivable via préférence système de réduction d'animation.
- Les convois gardent leur **trajet aller → livraison/objectif → trajet retour**, le retour possible ou l'abandon, avec **2–3 aléas en facile et 7–9 en extrême** (paliers intermédiaires conservés). Leurs décors changent progressivement selon la route générée.

## Documentation et traçabilité

- Bestiaire du canon v0.3.50 préservé : `src/reference/bestiary/`. Les espèces insuffisamment décrites dans Haven restent **non complétées biologiquement** ; les textes du prototype ne constituent pas une nouvelle biologie canonique.
- Nouvelle provenance enregistrée dans `src/ATTRIBUTIONS-IMAGES.md` avec SHA-256 exact des six images WebP transformées.
- Ajouts : `08-expedition-scenes-351.js`, `10-expedition-world-351.js`, `10-expedition-world-351.css`, six ressources, tests statiques et Chromium. Aucun contenu romanesque des trois livres, aucun changement de métier, quartier, salaire, PNJ normal ou équilibre des expéditions officielles.

## Réserves

Cette **CANDIDATE** reste une démonstration de mécaniques. Les rencontres ne sont pas encore toutes des récits multi-étapes approfondis, les effets des compétences sont schématiques, les équipiers du TEST ne sont pas les vrais PNJ persistants, les aventures TEST ne se rechargent pas après fermeture, les six décors ne sont pas encore des systèmes météorologiques, et Android physique n'a pas été testé. L'évolution vers les expéditions officielles nécessitera intégration PNJ/sauvegarde et validation littéraire FR/EN/ES/HU.
