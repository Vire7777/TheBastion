# SOUPIR: The Bastion — v0.2.000 (source intégrale)

**Base** : archive officielle intégrale v0.1.249. **Version runtime** : `src/version.json` = `0.2.000`.

## Conception mise en œuvre

1. **180 vrais habitants au départ**, sans population « hors champ » : 30 enfants de 6–12 ans, 20 adolescents de 13–17 ans, 130 adultes. Migration non destructive des populations des sauvegardes v3 à 100/130 habitants. La population peut croître et diminuer ensuite ; les morts et captifs ne sont jamais supprimés du tableau historique.
2. **Trois bandes démographiques indépendantes** calculées depuis la base initiale : enfants 24–36, ados 16–24, adultes 104–156. Les candidatures au prélèvement respectent un plancher, même si la situation évolue entre la préselection et la remise.
3. **Listes secrètes anticipées**, nominatives et liées au système officiel de tributs `ExpeditionYard`. Des noms de PNJ déjà réels sont prévus jusqu'à 14 jours avant leur remise ; aucune option publique n'en révèle le contenu avant l'annonce. Le joueur peut lire la liste publiée au dépôt d'expédition et éventuellement solliciter une exemption, dont les effets peuvent échouer ou entraîner le remplacement par une autre personne.
4. **Demandes humaines variables** selon la tension diplomatique, la graine de monde et les révisions des tributs. Autour d'une tension neutre, la distribution vise sur de nombreuses semaines environ 3 enfants, 2 adolescents et 2 adultes par semaine, sans quota hebdomadaire fixe.
5. **Disparitions irréversibles** : les captifs ne sont plus présents dans les lieux/emplois/conversations ordinaires. Leur mort, bien que connue comme règle de l'univers par l'auteur, n'est pas affirmée par leurs proches sans preuve visible ; la famille peut rester dans l'incertitude. Les faits sont inscrits dans `EventLedger`, pas dans un registre de vérité concurrent.
6. **Deuil familial persistant**, plus marqué lorsque l'enfant d'un parent est emmené : état de détresse, baisse de stabilité mentale, durée de mémoire, signaux de deuil au quotidien. En cas de perte d'un adulte actif professionnellement, incidence temporaire sur l'économie des proches.
7. **Arrivées régulières de vraies familles** : couples, parent seul avec enfants, tuteur et adolescents, groupes d'orphelins, individus isolés, etc. Composition des groupes privilégiant les tranches ayant besoin d'être renouvelées ; liens de parenté, voisinage et de métier avec les habitants déjà en place. Identifiants uniques et sauvegarde des antécédents. Les entrants peuvent occuper des métiers devenus vacants.
8. **Protection des postes cruciaux** : fonctions spéciales, postes supérieurs, 32 formateurs de compétences et professions vitales exemptés des Listes. Des pénuries peuvent encore exister en cas d'autres accidents ; l'immunité est liée à la fonction du PNJ, pas à une intrigue appréciée du joueur.
9. **Paroles ciblées en FR/EN/ES/HU** : huit amorces de passé migrant selon la famille et témoignages de deuil selon le lien familial et l'âge du disparu. Un témoignage ne transmet la connaissance au joueur qu'après un rendu réel du dialogue. Une simple question ne révèle pas la vérité secrète.
10. **Suite de tests enrichie** : 12 tests dédiés à la démographie v200, dont conservation des identifiants, chargement, information non observée, arrivages, protection et seuils.

## Ce que cette livraison ne prétend pas réaliser

- Le catalogue des 50 familles entièrement scénarisées « à la Beholder » n'a **pas** été écrit : huit antécédents migratoires servent pour l'instant d'amorces, complétés par les systèmes de relations et les histoires vivantes existantes.
- L'assemblée politique n'est **pas** encore une scène développée avec débats complets. Le panneau du dépôt permet de lire la Liste affichée et d'introduire une pétition ; les mécanismes diplomatiques des tributs sont conservés.
- La répartition démographique visée est une **politique de sélection / immigration**, pas une garantie absolue face aux catastrophes ou à un afflux excédentaire. Les pénuries entraînent de véritables listes incomplètes et peuvent aggraver les tensions diplomatiques.
- Aucun cycle de vraie sauvegarde F5 HTTP native ni APK Android n'a été testé dans le banc Chromium isolé.
- Tests : voir `src/docs/history/qa-audits/QA-v0.2.000.md`. Les campagnes longues et la suite Node exhaustive ne sont pas toutes validées.

**Canon et sécurité** : aucune sexualité avec mineurs, ambiguïté de Jure/Maja/Matej inchangée, tous les ouvrages du zip conservés, sauvegardes v3 inchangées, pas de suppression d'assets.
