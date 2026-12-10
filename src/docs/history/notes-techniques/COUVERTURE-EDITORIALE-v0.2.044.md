# Couverture éditoriale v0.2.044

Base de comparaison : v0.2.043. Comptage des répliques complètes et des gabarits effectivement livrés, par langue. Une même situation traduite en quatre langues compte comme quatre textes localisés, pas comme quatre histoires différentes.

| Ensemble | Par langue | FR + EN + ES + HU |
|---|---:|---:|
| 20 banques de conversation ordinaire, 20 choix chacune | 400 | 1 600 |
| 66 banques de réactions sociales complètes | 269 | 1 076 |
| Récits autonomes, rumeurs, dettes, entraide et conflits | 96 | 384 |
| Prêches des quatre cultes existants | 80 | 320 |
| Descriptions de lieux | 13 | 52 |
| Travail et formation | 19 | 76 |
| Initiatives des PNJ, demandes et conséquences | 24 | 96 |
| Gabarits de description physique | 2 | 8 |
| **Total** | **903** | **3 612** |

## Comparaison honnête des banques

Les 400 choix quotidiens par langue ont été remplacés. Les 65 anciens groupes sociaux produisaient 1 300 combinaisons par langue en assemblant des fragments. Ils sont remplacés par 269 réponses entières, avec un 66e groupe pour l'absence réelle de cadeau disponible. Il y a moins de combinaisons artificielles, pas une multiplication magique des situations.

Les 234 gabarits nommés modifiés par langue font partie d'un dictionnaire de 11 269 clés par langue. Ses 11 035 autres clés sont conservées, dont beaucoup de libellés, titres, boutons et données techniques. Les banques quotidiennes et sociales sont comptées séparément de ce dictionnaire. Le relevé de toutes ses clés ne signifie pas que chaque ancienne phrase a fait l'objet d'une relecture littéraire individuelle.

## Personnalité et contexte

La sélection sensible au caractère est raccordée aux deux points d'entrée existants NPC.dialogueLine et SocialActions.line. Elle couvre les banques quotidiennes et les réactions sociales traitées ici. Elle n'est pas un modèle génératif, ne réécrit pas les phrases en direct et ne rend pas automatiquement toutes les anciennes quêtes sensibles à chaque trait du PNJ.

Les récits spécialisés conservent leur sélection et leurs conditions existantes; leurs gabarits nommés sont simplement réécrits lorsque la liste de couverture les inclut. Les livres, manuscrits et documents de canon ne sont pas des dialogues à réécrire et sont conservés sans modification.

## Restant à reprendre

Les familles historiques de quêtes, enquêtes, carrières, journaux spécialisés, certains dialogues de quartier, textes économiques et événements rares ne sont pas déclarés entièrement refondus. Certaines entrées des versions 041-043, déjà retouchées, sont préservées. Il reste à relire ces ensembles dans leurs conditions d'affichage, sans appliquer de remplacement automatique aux paroles du monde entier.

## Références autonomes

Le dossier src/reference/editorial/v0.2.044/ contient le corpus approuvé et le relevé de couverture des clés par domaine et langue. Les tests comparent ces textes au contenu effectivement chargé par le jeu, et non uniquement à un fichier documentaire. L'archive QA contient les comparaisons avant/après, les résultats et les captures des conversations cliquées.
