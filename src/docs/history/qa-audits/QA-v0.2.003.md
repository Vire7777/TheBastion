# SOUPIR: The Bastion — v0.2.003 | Correctifs de la contre-expertise Claude

Base : archive officielle v0.2.002. **Aucun changement au rythme canonique des Listes ni à la démographie initiale** (30 enfants, 20 adolescents, 130 adultes). Liste toujours tirée à sa publication, et aucune population hors champ.

## Correctifs

- **B1** : les résidents disparus sont compactés en archives identifiables, sans calendrier ni comportement quotidien ; migration à la lecture des anciens états ; identifiants et faits EventLedger préservés.
- **B2–B6** : personnes à charge réellement présentes uniquement ; sortie du tueur en série enlevé distincte de sa mort en quatre langues ; catégories des demandes Brûleurs (âge/sexe) respectées ou déclarées manquantes ; partenaires disparus ne bloquent plus éternellement les relations ; deuil différencié pour les mineurs et les liens familiaux.
- **B7–B10** : cargo des convois relié aux noms de la Liste, secours des captifs nommés ; aucune substitution silencieuse ; demandes d'exemption désambiguïsées ; conversation interrompue par disparition refermable.
- **B11–B16** : nouvelles variantes et cooldown du deuil, accords, origines adaptées aux orphelins, cohérence des liens parents/enfants, anniversaires, question de suite non vide et noms réellement connus dans les biographies.
- **Banc de test** : les tests de cohérence des traductions prennent leur référence initiale immuable, évitant l'interférence d'autres tests qui modifient temporairement des traductions.

## Exécutions observées

- Validation de la bibliothèque, validation JavaScript et compilation Tweego 2.1.1 : **réussies** sur la source finale.
- 15 tests ciblés de correction : **15/15 réussis**.
- Simulations démographiques complètes : 60, 120 et 180 jours sur trois graines distinctes (v003-A/B/C). Aucune erreur dans leurs rapports. À 180 jours : 155 disparitions, 154 arrivées, 48 familles arrivées, 25 Listes ; 29 enfants, 20 adolescents et 130 adultes restants ; aucun déficit professionnel final. Les compteurs demeurent soumis à la politique d'immigration adaptative.
- Chromium CDP isolé : smoke général et contrôle ciblé réussis **avant la dernière modification du banc des traductions** ; aucun code runtime n'a changé depuis ces tests, mais le build a été recompilé.
- Suite exhaustive : un premier parcours des 32 lots s'est achevé avec trois échecs attribués à la contamination des dictionnaires de test ; ces trois lots ont été relancés avec succès après la correction. Une deuxième passe intégrale a été interrompue par la limite de durée du conteneur après 8 lots réussis. **Ne pas présenter la deuxième passe comme complète.**

## Limites restantes

- Le vrai F5 HTTP natif a été validé sur la v0.2.002 par Claude, **pas revalidé sur la v0.2.003** ici.
- Les campagnes longues vérifient la démographie et le moteur, pas l'expérience humaine complète. Les conséquences sociales, les dialogues et les histoires familiales doivent encore être évalués qualitativement.
- La représentation de l'assemblée et les marchandages politiques complets ne font pas partie de cette version corrective.
- Le rythme de prélèvement est une décision de l'auteur et n'a pas été modifié.
