# SOUPIR: The Bastion — v0.2.112 (10 novembre 2026)

Base officielle : v0.2.111. **Cette livraison apporte un protocole QA V3, sans modification des systèmes de jeu.** La version affichée passe à 0.2.112.

## Corriger le modèle de simulation

Le V2 liait à tort certains métiers à une personnalité. En V3, deux axes indépendants :

- **Personnalités** : Habitué, À l'écoute, Explorateur fidèle. Interdiction de Discret, Travailleur discret, Isolé ou autre profil passif.
- **Métiers/parcours** : 26 carrières, voies indépendantes et spécialisations de factions réellement identifiées dans le code, qui peuvent toutes être associées à n'importe laquelle des trois personnalités.
- **Matrice** : 26 × 3 = 78 combinaisons par monde, cinq mondes reproductibles A à E et trois horizons 30/100/300 jours ; suite complète exécutable par script.

La simulation de carrière utilise les actions et conditions du jeu sans crédit fictif, recrutement gratuit ni promotions accordées par le benchmark. Chaque parcours rapporte ses refus et blocages.

## Recherches de la pègre

Le recrutement mafieux est rejoué par les véritables procédures du jeu, sans attribuer automatiquement une livraison initiale à un profil qui doit tester le recouvrement. Le bot ne reste plus enfermé au Quartier bas à une heure fixe. Pour les missions avec une cible : déplacements entre quartiers publics et établissements ouverts à des heures différentes, recherches seulement parmi les PNJ présents et visibles, résolution authentique des livraisons et du recouvrement. La piste ne connaît pas le lieu privé de la cible. Les missions exigeant un rang supérieur peuvent légitimement être refusées.

## Honnêteté des mesures

- Contrats V1 et V2 figés et vérifiés par SHA-256 ; protocole V3 indépendant et lui-même épinglé.
- Mesure séparée des interactions sociales effectivement affichées, des histoires canoniques et de la progression professionnelle.
- Cinq parcours avec adaptation incomplète sont déclarés dans `COVERAGE-v3.json`, non comptabilisés comme réussites.
- Le temps d'observation est synthétique : les résultats **ne valident pas l'économie complète de survie**, le coût de vie ni l'accès réel à toutes les carrières sur 300 jours.

Détails : `src/tests/benchmark-standard-v3/METHOD-v3.md`.
