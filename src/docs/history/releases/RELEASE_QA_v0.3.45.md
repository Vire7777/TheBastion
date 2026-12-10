# QA — SOUPIR: The Bastion v0.3.45 CANDIDATE

| Contrôle | Résultat mesuré |
|---|---|
| Source unique | v0.3.44, archive originale SHA-256 `b89c126d6b92ea061e4327276d79d0ed4ebce6024a942cbc211ab9b6abb03c7b` |
| Fichier de données expéditions | 3 changements de tableaux `MANIFESTS` ciblés uniquement |
| Inscription et affichage (Node) | **1/1** nouveau test, vérifie les 3 manifestes, ordre et pondérations, compétences retirées, ancienne entrée |
| Autres tests Node expédition/convoyage/rondes/récupération | **93/93** réussis au total, dont le nouveau test |
| Chromium : 3 fiches × 4 langues | **12/12** listes exactes (FR/EN/ES/HU), zéro exception remontée |
| Chromium : fermeture du dépôt à 18 h | **1/1** parcours réussi, panneaux consultables et activités bloquées |
| Chromium : menu latéral | **11/11** formats testés (dont formats étroits et fenêtres basses) |
| Chromium : flou par défaut et persistance | **1/1** réussi : Moyen = 3 px, choix utilisateur préservé |
| JavaScript | **570** modules validés, zéro erreur structurelle et syntaxique |
| Assets runtime | **103/103** trouvés, licences audio contrôlées à la compilation |
| Traductions | **52 856** valeurs, **13 214** clés, quatre langues, parité et placeholders validés |
| Tweego 2.1.1 | **2/2** compilations reproductibles, HTML SHA-256 `acaf1f98b3d0473d7bf2a497dc457c12248e946a0c51a34a10e93f67a11faa69` |
| Suite Node entière | **NON EXÉCUTÉE** pour cette livraison : total possible 2 903 tests |

### Limites spécifiques

- La nouvelle fiche du manifeste n'altère pas les incidents ni les trois phases de choix. Certains choix défensifs conservent Combat indépendamment des profils utiles généraux.
- `salvageSweep` possède une sixième compétence latente `strength` : elle n'est ni affichée ni utilisée par l'inscription du joueur (limite actuelle : `slice(0,5)`). Non modifiée dans ce patch.
- Des manifestations historiques construites à partir de leur ID récupèrent les nouveaux profils via `entryDefinition`; **ceci ne vaut pas test d'import d'anciennes sauvegardes réelles**.
- Le défaut P1 déjà connu de double suppression des métadonnées d'eau de mycélium par la confiscation demeure ouvert ; la correction ne traite pas ce système.
- Aucun test matériel Android, ni suite générale de 2 903 tests, ni simulation d'équilibrage longue n'est revendiqué.

Les logs de construction, de tests, les extraits modifiés et les résultats JSON du navigateur sont regroupés dans `SOUPIR_The_Bastion_QA_v0.3.45.zip`.
