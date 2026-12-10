# SOUPIR: The Bastion - v0.2.155

## Objet de la livraison

Passe littéraire complémentaire sur la **pègre**, issue exclusivement de l'archive source complète v0.2.154. Le Conseil n'est pas modifié dans cette version.

**46 clés narratives supplémentaires**, chacune écrite en FR/EN/ES/HU : **184 textes localisés**. Les 64 clés de pègre déjà traitées en v0.2.154 restent intactes. Ce ne sont ni 46 nouveaux événements de gameplay ni une refonte exhaustive des deux carrières : il s'agit de passages existants.

| Domaine | Clés réécrites |
| --- | ---: |
| Club clandestin (077), incidents et parrain | 7 |
| Fosse aux insectes et preneur de paris (078-079) | 19 |
| Rumeurs, dettes et conséquences (071-073) | 12 |
| Promotions et hiérarchie (081) | 4 |
| Commerce clandestin mycélien (082) | 4 |
| **Total** | **46** |

## Exigence narrative

Les conversations partent des soucis réels : revenus perdus, soins des insectes, soupçons entre employés, familles sous pression, confiance dans un lieutenant ou risques pris pour un commerce. Plusieurs personnes peuvent parler sans être d'accord ; aucune n'est obligée d'expliquer les règles au joueur. Les monologues abstraits sont évités. Les récompenses, grades, conditions et suites ne sont pas inventés. Les passages déjà réussis sont conservés.

Exemple - joueur ruiné du club :
> « Cinq jetons. Juste de quoi me refaire. » Le caissier secoue la tête : « Tu as dit la même chose avant la dernière partie. » « Et toi, tu as encaissé quand même. »

Exemple - fosse, cage rompue :
> « La sortie ! Fermez la sortie ! » crie quelqu'un. « Et les gens, ils passent par où ? » répond une voix près de la porte.

Les versions complètes des passages, avant et après, sont dans `AVANT_APRES.json`. Chaque clé a une entrée de sauvegarde dans `SAUVEGARDES_PAR_SCENE.jsonl` dans la source.

## Compatibilité et différence de code

Comparaison avec le ZIP v0.2.154 : **28 fichiers JavaScript de traductions modifiés**, `version.json`, huit scripts QA dont seule la liste des versions acceptées a été étendue, et des documents nouveaux. Zéro modification des moteurs de jeu, des montants, des choix, des probabilités ou des états. Les macros de genre et ensembles de variables dynamiques par clé sont conservés.

## Vérifications v0.2.155

- Compilation Tweego 2.1.1 / SugarCube, **deux HTML strictement identiques**, SHA-256 `e372cbde00be1d73f17f4cc598c1057dce5cfc57a45df679b8debe12ac8c5012`.
- QA gate : **6/6**.
- Audits narratifs historiques : **9/9**.
- Traductions : **51 268 valeurs / 12 817 clés par langue**, variables et rendu dynamique conformes.
- **167 tests ciblés** sur la pègre et les insectes : 56/56, 56/56 et 55/55, aucun échec (trois groupes). Le dernier groupe a été interrompu par la limite de commande, mais son journal complet confirme une conclusion à 55/55.
- Régressions d'affichage héritées : **8/8**.
- Contrôle de syntaxe : **28 modules JS localisés valides**.
- ZIP sources, jouable, QA et kit : CRC vérifiés ; ressources conservées par rapport au jouable v0.2.154.

**Limites de validation** : les 2 821 tests généraux ne sont pas tous relancés ; pas de validation interactive Chromium, F5 ou Android ; une relecture littéraire reste une appréciation artistique et ne se certifie pas par test. Prochaine étape possible : autres passages de la pègre restant à approfondir, ou Conseil, selon l'exigence éditoriale retenue.
