# SOUPIR: The Bastion — v0.2.108

Date : 10 novembre 2026. Base : v0.2.107. Incrément : +0.0.1.

## Reliques et rebuts désormais issus des expéditions

- La cour des expéditions ne crée plus automatiquement de nouvelles reliques tous les 3 à 7 jours, ni un lot hebdomadaire de matériaux artistiques.
- Une expédition de **fouille des ruines** (`salvageSweep`) ou de **reconnaissance** (`scoutRecon`), **réellement rentrée** avec le résultat `success` ou `exceptional`, déclenche un arrivage : **4 à 6 rebuts** pour l'atelier et **1 à 3 curiosités** pour le comptoir des reliques.
- Aucun arrivage de ce type après échec, succès partiel, chasse, commerce ou convois des Brûleurs. Chaque rapport de retour ne peut être crédité qu'une fois.
- La caractéristique « valeur artistique cachée » est attribuée et figée **au retour** : **12 % des unités au fil des arrivages**, sans nouveau tirage à chaque inspection. Des semaines peuvent n'apporter aucune pièce intéressante.
- Le trait **Esprit artistique** permet de repérer certains détails et, après achat, de proposer la trouvaille au revendeur d'art comme une pièce unique. Un autre joueur peut acquérir le même objet, mais ne dispose pas de cet éclairage.
- L'achat et la revente utilisent les stocks et les bourses réels. Le revendeur doit exister, être présent et être solvable ; un bénéfice n'est pas automatique.
- Les rayonnages conservent au plus 18 curiosités et 24 rebuts proposés à la vente. Les unités plus anciennes sont déplacées dans l'arrière-réserve du comptoir, pas reproduites ou discrètement vendues. La qualité cachée est persistante.
- Les marchandises obtenues sont visibles à la cour et dans le rapport du retour. Des textes spécifiques ont été ajoutés en français, anglais, espagnol et hongrois.

## Activité d'artiste entre deux arrivages

La fouille ordinaire des rebuts du Quartier bas et la fabrication d'œuvres à domicile, déjà présentes en v0.2.107, restent ouvertes ; le marché d'art et l'étal commercial existants servent toujours à vendre. Les revenus moyens sur des campagnes de 100 à 365 jours **ne sont pas encore certifiés** : il faut les mesurer avant d'affirmer qu'un artiste peut vivre uniquement de son activité.

## Tests et intégrité

- Suite Node complète : **2 582/2 582**, 24 lots, zéro échec ; 12 nouveaux tests sur les arrivages, le trait, le stockage, la revente et les sauvegardes.
- Chromium : **5 parcours ciblés réussis** : `hotfix108`, `hotfix107`, `hotfix106`, `hotfix105` et `politics101`.
- Validation statique : **554 modules JavaScript**, sans erreur ; compilation Tweego 2.1.1 / SugarCube.
- Les sources complètes, les trois romans, 66 fichiers audio, actifs historiques, benchmarks et décisions de canon restent conservés.
- Non testés : Android, F5 natif, rentabilité économique longue durée, politique et narration sur des parties de 365 jours.
